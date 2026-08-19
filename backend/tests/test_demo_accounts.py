from app.main import seed_demo_accounts
from app.database import SessionLocal
from app.models.entities import User


def test_seed_demo_accounts_creates_doctor_and_admin():
    seed_demo_accounts()

    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@clinic.com").first()
        doctor = db.query(User).filter(User.email == "doctor@clinic.com").first()

        assert admin is not None
        assert admin.role == "admin"
        assert doctor is not None
        assert doctor.role == "doctor"
    finally:
        db.close()
