import { useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

function Register({ onRegistered, goToLogin }) {
  const [form, setForm] = useState({
    username: "",
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const register = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      await axios.post(`${API}/auth/register`, form);

      setMessage(
        "Registration successful! You can now log in."
      );

      setTimeout(() => {
        onRegistered();
      }, 1000);
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-icon">
          +
        </div>

        <h1>Patient Management</h1>

        <p className="login-subtitle">
          Doctor Appointment System
        </p>

        <div className="login-divider"></div>

        <h2>Create Account</h2>

        <p className="login-description">
          Register as a patient
        </p>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        {message && (
          <div className="login-success">
            {message}
          </div>
        )}

        <form onSubmit={register}>

          <div className="form-group">
            <label>Username</label>
            <input
              name="username"
              type="text"
              placeholder="Choose a username"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Full Name</label>
            <input
              name="name"
              type="text"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Create a password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Register"}
          </button>

        </form>

        <p className="login-footer">
          Already have an account?
        </p>

        <button
          type="button"
          className="secondary-button"
          onClick={goToLogin}
        >
          Back to Login
        </button>

      </div>
    </div>
  );
}

export default Register;