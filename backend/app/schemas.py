from datetime import datetime

from pydantic import BaseModel, EmailStr


class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str
    name: str
    date_of_birth: datetime
    gender: str | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AppointmentCreate(BaseModel):
    patient_id: int
    doctor_id: int
    slot_time: datetime

class DoctorCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    name: str
    specialization: str

class AvailabilityCreate(BaseModel):
    slot_time: datetime