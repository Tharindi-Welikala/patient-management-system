import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

function DoctorDashboard({ user }) {
  const [message, setMessage] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [slotTime, setSlotTime] = useState("");
  const [appointments, setAppointments] = useState([]);

  const createSlot = async () => {
    if (!doctorId || !slotTime) {
      setMessage("Enter doctor ID and slot time.");
      return;
    }

    try {
      await axios.post(
        `${API}/doctors/${doctorId}/slots`,
        {
          slot_time: new Date(slotTime).toISOString(),
        }
      );

      setMessage("Availability slot created!");
      setSlotTime("");
    } catch (error) {
      setMessage(
        error.response?.data?.detail ||
          "Failed to create slot."
      );
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Doctor Dashboard</h1>
        <p>Welcome, {user.email}</p>
      </div>

      {message && (
        <div className="message">
          {message}
        </div>
      )}

      <div className="card">
        <h2>Add Availability Slot</h2>

        <label>Doctor ID</label>

        <input
          type="number"
          value={doctorId}
          onChange={(e) =>
            setDoctorId(e.target.value)
          }
          placeholder="Doctor ID"
        />

        <label>Date & Time</label>

        <input
          type="datetime-local"
          value={slotTime}
          onChange={(e) =>
            setSlotTime(e.target.value)
          }
        />

        <button onClick={createSlot}>
          Add Availability
        </button>
      </div>

      <div className="card">
        <h2>Doctor Information</h2>

        <p>
          <strong>Email:</strong> {user.email}
        </p>

        <p>
          <strong>Role:</strong> {user.role}
        </p>
      </div>
    </div>
  );
}

export default DoctorDashboard;