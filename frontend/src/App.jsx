import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  const [user, setUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  if (!user && showRegister) {
  return (
    <Register
      onRegistered={() => setShowRegister(false)}
      goToLogin={() => setShowRegister(false)}
    />
  );
}

if (!user) {
  return (
    <Login
      onLogin={setUser}
      goToRegister={() => setShowRegister(true)}
    />
  );
}

  return (
    <div>
      <header className="navbar">
        <div>
          <strong>Patient Management System</strong>
        </div>

        <div>
          <span>
            {user.email} ({user.role})
          </span>

          <button onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      {user.role === "patient" && (
        <PatientDashboard user={user} />
      )}

      {user.role === "doctor" && (
        <DoctorDashboard user={user} />
      )}

      {user.role === "admin" && (
        <AdminDashboard user={user} />
      )}
    </div>
  );
}

export default App;