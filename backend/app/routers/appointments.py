from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import Appointment, Doctor, Patient, Availability
from app.schemas import AppointmentCreate

router = APIRouter(prefix="/appointments", tags=["Appointments"])


@router.post("", status_code=201)
def create_appointment(
    request: AppointmentCreate,
    db: Session = Depends(get_db),
):
    # Check patient
    patient = db.query(Patient).filter(
        Patient.id == request.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    # Check doctor
    doctor = db.query(Doctor).filter(
        Doctor.id == request.doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    # Check availability
    slot = db.query(Availability).filter(
        Availability.doctor_id == request.doctor_id,
        Availability.slot_time == request.slot_time,
        Availability.is_available == True,
    ).first()

    if not slot:
        raise HTTPException(
            status_code=409,
            detail="This appointment slot is not available"
        )

    # Create appointment
    appointment = Appointment(
        patient_id=request.patient_id,
        doctor_id=request.doctor_id,
        slot_time=request.slot_time,
        status="booked",
    )

    db.add(appointment)

    # Mark slot as unavailable
    slot.is_available = False

    db.commit()
    db.refresh(appointment)

    return {
        "message": "Appointment booked successfully",
        "appointment_id": appointment.id,
        "patient_id": appointment.patient_id,
        "doctor_id": appointment.doctor_id,
        "slot_time": appointment.slot_time,
        "status": appointment.status,
    }

@router.get("")
def list_appointments(
    db: Session = Depends(get_db),
):
    appointments = (
        db.query(Appointment)
        .order_by(Appointment.slot_time)
        .all()
    )

    return [
        {
            "id": appointment.id,
            "patient_id": appointment.patient_id,
            "doctor_id": appointment.doctor_id,
            "slot_time": appointment.slot_time,
            "status": appointment.status,
        }
        for appointment in appointments
    ]


@router.patch("/{appointment_id}/cancel")
def cancel_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    if appointment.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Appointment is already cancelled"
        )

    appointment.status = "cancelled"

    # Make the slot available again
    slot = db.query(Availability).filter(
        Availability.doctor_id == appointment.doctor_id,
        Availability.slot_time == appointment.slot_time,
    ).first()

    if slot:
        slot.is_available = True

    db.commit()
    db.refresh(appointment)
    return {
        "message": "Appointment cancelled successfully",
        "appointment_id": appointment.id,
        "status": appointment.status,
    }