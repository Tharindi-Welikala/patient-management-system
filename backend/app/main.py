from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import engine, Base, SessionLocal
from app.models import entities  # noqa: F401
from app.models.entities import User, Doctor

from app.routers.auth import router as auth_router
from app.routers.appointments import router as appointments_router
from app.routers.doctors import router as doctors_router


def seed_demo_accounts():
    db: Session = SessionLocal()
    try:
        if not db.query(User).filter(User.email == "admin@clinic.com").first():
            admin_user = User(
                username="admin",
                email="admin@clinic.com",
                hashed_password=hash_password("admin123"),
                role="admin",
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)

        if not db.query(User).filter(User.email == "doctor@clinic.com").first():
            doctor_user = User(
                username="doctor",
                email="doctor@clinic.com",
                hashed_password=hash_password("doctor123"),
                role="doctor",
            )
            db.add(doctor_user)
            db.commit()
            db.refresh(doctor_user)

            doctor_record = Doctor(
                user_id=doctor_user.id,
                name="Clinic Doctor",
                specialization="General Medicine",
            )
            db.add(doctor_record)
            db.commit()
    finally:
        db.close()


Base.metadata.create_all(bind=engine)
seed_demo_accounts()


app = FastAPI(title="Patient Management System")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(appointments_router)
app.include_router(doctors_router)


@app.get("/health")
def health():
    return {"status": "ok"}