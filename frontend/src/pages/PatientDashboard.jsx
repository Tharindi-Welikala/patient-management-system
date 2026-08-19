import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

function PatientDashboard({ user }) {
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [doctorId, setDoctorId] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadDoctors();
    loadAppointments();
  }, []);

  const loadDoctors = async () => {
    try {
      const response = await axios.get(`${API}/doctors`);
      setDoctors(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadAppointments = async () => {
    try {
      const response = await axios.get(`${API}/appointments`);
      setAppointments(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadSlots = async (id) => {
    setDoctorId(id);
    setSelectedSlot("");

    if (!id) {
      setSlots([]);
      return;
    }

    try {
      const response = await axios.get(
        `${API}/doctors/${id}/slots`
      );
      setSlots(response.data);
    } catch (error) {
      console.error(error);
      setSlots([]);
    }
  };

  const bookAppointment = async () => {
    if (!doctorId || !selectedSlot) {
      setMessage("Please select a doctor and slot.");
      return;
    }

    try {
      await axios.post(`${API}/appointments`, {
        patient_id: Number(user.id),
        doctor_id: Number(doctorId),
        slot_time: selectedSlot,
      });

      setMessage("Appointment booked successfully!");
      setSelectedSlot("");

      await loadSlots(doctorId);
      await loadAppointments();
    } catch (error) {
      console.error(error);

      setMessage(
        error.response?.data?.detail ||
          "Failed to book appointment."
      );
    }
  };

  const cancelAppointment = async (id) => {
    try {
      await axios.patch(
        `${API}/appointments/${id}/cancel`
      );

      setMessage("Appointment cancelled successfully.");

      await loadAppointments();

      if (doctorId) {
        await loadSlots(doctorId);
      }
    } catch (error) {
      console.error(error);

      const detail = error.response?.data?.detail;

      if (Array.isArray(detail)) {
        setMessage(
          detail.map((item) => item.msg).join(", ")
        );
      } else {
        setMessage(
          detail || "Failed to cancel appointment."
        );
      }
    }
  };

  return (
    <div className="container">

      <div className="card">
        <h1>Patient Dashboard</h1>
        <p>
          Welcome, {user.email}
        </p>
      </div>

      {message && (
        <div className="message">
          {message}
        </div>
      )}

      <section className="card">
        <h2>Book Appointment</h2>

        <p>
          Patient ID: <strong>{user.id}</strong>
        </p>

        <label>Doctor</label>

        <select
          value={doctorId}
          onChange={(e) =>
            loadSlots(e.target.value)
          }
        >
          <option value="">
            Select doctor
          </option>

          {doctors.map((doctor) => (
            <option
              key={doctor.id}
              value={doctor.id}
            >
              {doctor.name} -{" "}
              {doctor.specialization}
            </option>
          ))}
        </select>

        <label>Available Slot</label>

        <select
          value={selectedSlot}
          onChange={(e) =>
            setSelectedSlot(e.target.value)
          }
        >
          <option value="">
            Select slot
          </option>

          {slots.map((slot) => (
            <option
              key={slot.id}
              value={slot.slot_time}
            >
              {new Date(
                slot.slot_time
              ).toLocaleString()}
            </option>
          ))}
        </select>

        <button onClick={bookAppointment}>
          Book Appointment
        </button>
      </section>

      <section className="card">
        <h2>Doctors</h2>

        {doctors.length === 0 ? (
          <p>No doctors available.</p>
        ) : (
          doctors.map((doctor) => (
            <div
              className="doctor"
              key={doctor.id}
            >
              <strong>
                {doctor.name}
              </strong>

              <span>
                {doctor.specialization}
              </span>
            </div>
          ))
        )}
      </section>

      <section className="card">
        <h2>My Appointments</h2>

        {appointments.length === 0 ? (
          <p>No appointments found.</p>
        ) : (
          appointments
            .filter(
              (appointment) =>
                appointment.patient_id ===
                user.id
            )
            .map((appointment) => (
              <div
                className="appointment"
                key={appointment.id}
              >
                <div>
                  <strong>
                    Appointment #
                    {appointment.id}
                  </strong>

                  <p>
                    Doctor:{" "}
                    {appointment.doctor_id}
                  </p>

                  <p>
                    {new Date(
                      appointment.appointment_time
                    ).toLocaleString()}
                  </p>

                  <span
                    className={`status ${appointment.status}`}
                  >
                    {appointment.status}
                  </span>
                </div>

                {appointment.status ===
                  "booked" && (
                  <button
                    className="cancel"
                    onClick={() =>
                      cancelAppointment(
                        appointment.id
                      )
                    }
                  >
                    Cancel
                  </button>
                )}
              </div>
            ))
        )}
      </section>

    </div>
  );
}

export default PatientDashboard;