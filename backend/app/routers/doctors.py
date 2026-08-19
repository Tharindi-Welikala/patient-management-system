from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import get_db
from app.models.entities import User, Doctor, Availability
from app.schemas import DoctorCreate, AvailabilityCreate

router = APIRouter(prefix="/doctors", tags=["Doctors"])

@router.post("", status_code=201)
def create_doctor(
    request: DoctorCreate,
    db: Session = Depends(get_db),
):
    existing_user = db.query(User).filter(
        User.email == request.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = User(
        username=request.username,
        email=request.email,
        hashed_password=hash_password(request.password),
        role="doctor",
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    new_doctor = Doctor(
        user_id=new_user.id,
        name=request.name,
        specialization=request.specialization,
    )

    db.add(new_doctor)
    db.commit()
    db.refresh(new_doctor)

    return {
        "message": "Doctor created successfully",
        "doctor_id": new_doctor.id,
        "user_id": new_user.id,
        "name": new_doctor.name,
        "specialization": new_doctor.specialization,
    }


@router.get("")
def list_doctors(
    specialization: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Doctor)

    if specialization:
        query = query.filter(
            Doctor.specialization.ilike(f"%{specialization}%")
        )

    doctors = query.order_by(Doctor.name).all()

    return [
        {
            "id": doctor.id,
            "name": doctor.name,
            "specialization": doctor.specialization,
        }
        for doctor in doctors
    ]

@router.post("/{doctor_id}/slots", status_code=201)
def create_slot(
    doctor_id: int,
    request: AvailabilityCreate,
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(
        Doctor.id == doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    existing_slot = db.query(Availability).filter(
        Availability.doctor_id == doctor_id,
        Availability.slot_time == request.slot_time
    ).first()

    if existing_slot:
        raise HTTPException(
            status_code=409,
            detail="This slot already exists"
        )

    new_slot = Availability(
        doctor_id=doctor_id,
        slot_time=request.slot_time,
        is_available=True,
    )

    db.add(new_slot)
    db.commit()
    db.refresh(new_slot)

    return {
        "message": "Availability slot created successfully",
        "slot_id": new_slot.id,
        "doctor_id": new_slot.doctor_id,
        "slot_time": new_slot.slot_time,
        "is_available": new_slot.is_available,
    }

@router.get("/{doctor_id}/slots")
def get_available_slots(
    doctor_id: int,
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(
        Doctor.id == doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    slots = (
        db.query(Availability)
        .filter(
            Availability.doctor_id == doctor_id,
            Availability.is_available.is_(True),
        )
        .order_by(Availability.slot_time)
        .all()
    )

    return [
        {
            "id": slot.id,
            "slot_time": slot.slot_time,
            "is_available": slot.is_available,
        }
        for slot in slots
    ]