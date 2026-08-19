# Patient Management System

A full-stack patient management and doctor appointment booking system.

## Tech Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- JWT Authentication
- bcrypt/password hashing

### Frontend
- React
- Vite
- Axios
- React Hooks

### Database
- PostgreSQL

## Features

### Patients
- Register an account
- Login securely
- Browse doctors
- Filter doctors by specialization
- View available appointment slots
- Book appointments
- View appointments
- Cancel appointments

### Doctors
- Login with doctor account
- View their schedule
- Create availability slots

### Security
- JWT authentication
- Role-based authorization
- Password hashing
- Patients can only manage their own appointments
- Doctors can only access their own schedules

## Project Structure

```text
patient-management-system/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── schemas.py
│   │   └── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md

## Running the Backend

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

## Running the Frontend

```
cd frontend
npm install
npm run dev
```

The frontend will be available at the URL shown by Vite.

## Database Setup

Create a PostgreSQL database and configure the database connection in the backend environment configuration.

Example:

```
DATABASE_URL=postgresql://username:password@localhost:5432/patient_management
```

## Authentication

The application uses JWT bearer authentication.

Patients and doctors have different roles and access permissions.

## API Overview

### Authentication

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Doctors

- `POST /doctors`
- `GET /doctors`
- `POST /doctors/{doctor_id}/slots`
- `GET /doctors/{doctor_id}/slots`
- `GET /doctors/{doctor_id}/schedule`

### Appointments

- `POST /appointments`
- `GET /appointments`
- `PATCH /appointments/{appointment_id}/cancel`

## Design Decisions

The backend uses FastAPI with SQLAlchemy to provide a clear separation between API routes, database models, schemas, and authentication logic.

PostgreSQL is used as the relational database because appointments have relationships between patients, doctors, availability slots, and bookings.

JWT authentication is used to protect authenticated endpoints and provide role-based access.

## Edge Cases

The system validates:

- Invalid login credentials
- Duplicate registration
- Non-existent doctors
- Non-existent appointment slots
- Duplicate appointment bookings
- Invalid appointment data
- Cancelling appointments
- Unauthorized access

## What I Would Improve With More Time

With more development time I would add:

- Docker and docker-compose
- Automated integration tests
- Better appointment filtering and pagination
- Email notifications
- Doctor weekly calendar view
- Database migrations using Alembic
- Production deployment configuration