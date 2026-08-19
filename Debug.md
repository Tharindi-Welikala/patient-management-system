# Part 2: Debugging Exercise

## Bugs Found and Fixes

### 1. SQL Injection
**Problem:** Both endpoints build SQL queries using f-strings, directly interpolating
`doctor_id`, `slot_time`, `patient_id`, and `date` into the query text
(e.g. `WHERE doctor_id = {doctor_id}`). Any of these values could contain malicious
SQL (e.g. `slot_time = "'; DROP TABLE appointments; --"`), letting an attacker read,
modify, or delete arbitrary data.

**Fix:** Use parameterized queries. Pass values through SQLAlchemy's bound parameters
(`:doctor_id`, `:slot_time`, etc.) instead of string-formatting them into the query.
The database driver handles escaping safely.

---

### 2. Double-Booking Race Condition
**Problem:** The booking flow does a `SELECT` to check if the slot is free, then a
separate `INSERT`. If two patients hit the endpoint at nearly the same instant, both
requests can pass the `SELECT` check before either one commits the `INSERT` — resulting
in two bookings for the same doctor/slot. The check-then-act pattern is not atomic.

**Fix:** Don't rely on the application-level check alone. Add a database-level
**partial unique constraint** on `(doctor_id, slot_time)` for rows where
`status = 'booked'`:

```sql
CREATE UNIQUE INDEX uq_doctor_slot_booked
ON appointments (doctor_id, slot_time)
WHERE status = 'booked';
```

This makes it impossible for the database to accept two concurrent "booked" rows for
the same doctor/slot, regardless of timing. The app then simply attempts the insert
inside a transaction and catches the resulting `IntegrityError` to return a proper
409 Conflict.

---

### 3. No Authentication/Authorization
**Problem:** `patient_id` is accepted as a plain request parameter. Any caller can book
(or later, cancel) an appointment on behalf of *any* patient just by passing a
different ID — there's no verification that the caller actually is that patient.

**Fix:** Derive the patient's identity from an authenticated session/token
(e.g. a `get_current_patient` dependency), never from client-supplied input. The
`patient_id` field should be removed from the request body entirely.

---

### 4. No Input Validation
**Problem:** `slot_time` is accepted as a raw string with no validation. Nothing
prevents booking a slot in the past, a malformed date, or garbage text that later
breaks downstream logic or reporting.

**Fix:** Type the field as a `datetime` (FastAPI/Pydantic will validate and parse it
automatically) and explicitly reject any `slot_time` that is not in the future.

---

### 5. Database Connections Are Never Closed (Resource Leak)
**Problem:** `conn = engine.connect()` is called but the connection is never closed
or returned to the pool. Under sustained load, this exhausts the connection pool and
eventually crashes the service.

**Fix:** Use a context manager (`with engine.connect() as conn:` or
`with engine.begin() as conn:`) so the connection is always released, even if an
exception is raised.

---

### 6. Missing Transaction/Commit
**Problem:** The `INSERT` is executed but never committed. Depending on the engine's
`autocommit` configuration, the write may silently be rolled back or never persisted,
even though the endpoint returns a "success" response.

**Fix:** Wrap the check-and-insert in an explicit transaction using `engine.begin()`,
which commits automatically on success and rolls back automatically if an exception
occurs.

---

### 7. Incorrect HTTP Status Codes
**Problem:** Error cases (e.g. "slot already booked") return a `200 OK` with an
`{"error": ...}` body instead of a proper error status. Clients (and monitoring tools)
can't distinguish success from failure without inspecting the body.

**Fix:** Raise `HTTPException` with appropriate status codes:
- `409 Conflict` — slot already booked
- `400 Bad Request` — invalid/past slot time
- `201 Created` — successful booking

---

### 8. `dict(row)` Doesn't Reliably Work
**Problem:** In modern versions of SQLAlchemy (1.4+/2.0), `Row` objects no longer
support direct `dict()` conversion the way older versions did; this can raise an error
or produce incorrect results depending on version.

**Fix:** Use `dict(row._mapping)` to correctly convert a `Row` to a dictionary.

---

## Fixed Code

```python
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from app.db import engine
from app.auth import get_current_patient  # however auth is implemented

router = APIRouter()

@router.post("/appointments", status_code=201)
def book_appointment(
    doctor_id: int,
    slot_time: datetime,
    current_patient=Depends(get_current_patient),  # trust auth, not client input
):
    if slot_time <= datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Cannot book a slot in the past")

    with engine.begin() as conn:  # transaction: commits on success, rolls back on error
        try:
            conn.execute(
                text("""
                    INSERT INTO appointments (patient_id, doctor_id, slot_time, status)
                    VALUES (:patient_id, :doctor_id, :slot_time, 'booked')
                """),
                {
                    "patient_id": current_patient.id,
                    "doctor_id": doctor_id,
                    "slot_time": slot_time,
                },
            )
        except IntegrityError:
            # relies on a unique constraint on (doctor_id, slot_time) WHERE status = 'booked'
            raise HTTPException(status_code=409, detail="Slot already booked")

    return {"status": "booked"}


@router.get("/doctors/{doctor_id}/schedule")
def get_schedule(doctor_id: int, date: str = ""):
    with engine.connect() as conn:
        result = conn.execute(
            text("""
                SELECT id, patient_id, slot_time, status
                FROM appointments
                WHERE doctor_id = :doctor_id AND slot_time::date = :date::date
                ORDER BY slot_time
            """),
            {"doctor_id": doctor_id, "date": date or datetime.now().date()},
        )
        return [dict(row._mapping) for row in result]
```

**Supporting migration** (prevents double-booking at the database level):

```sql
CREATE UNIQUE INDEX uq_doctor_slot_booked
ON appointments (doctor_id, slot_time)
WHERE status = 'booked';
```