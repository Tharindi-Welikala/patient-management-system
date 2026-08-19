import { useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const DEMO_USERS = {
  doctor: {
    email: "doctor@clinic.com",
    password: "doctor123",
  },
  admin: {
    email: "admin@clinic.com",
    password: "admin123",
  },
};

function Login({ onLogin, goToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, {
        email,
        password,
      });

      const token = response.data.access_token;

      localStorage.setItem("token", token);

      const me = await axios.get(`${API}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      onLogin(me.data);
    } catch (error) {
      console.error(error);

      setError(
        error.response?.data?.detail ||
          "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = async (role) => {
    const demoUser = DEMO_USERS[role];
    if (!demoUser) return;

    setEmail(demoUser.email);
    setPassword(demoUser.password);
    setError("");

    try {
      const response = await axios.post(`${API}/auth/login`, {
        email: demoUser.email,
        password: demoUser.password,
      });

      const token = response.data.access_token;
      localStorage.setItem("token", token);

      const me = await axios.get(`${API}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      onLogin(me.data);
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          `Unable to log in as ${role}.`
      );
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

        <h2>Welcome Back</h2>

        <p className="login-description">
          Sign in to access your account
        </p>

        <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="secondary-button"
            onClick={() => fillDemoCredentials("doctor")}
          >
            Demo Doctor Login
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => fillDemoCredentials("admin")}
          >
            Demo Admin Login
          </button>
        </div>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={login}>

          <div className="form-group">
            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />
          </div>

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={goToRegister}
            >
  Create a Patient Account
</button>

        </form>

        <p className="login-footer">
          Secure access to your healthcare portal
        </p>

      </div>
    </div>
  );
}

export default Login;