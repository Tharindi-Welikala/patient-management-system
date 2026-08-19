function AdminDashboard({ user }) {
  return (
    <div className="container">
      <div className="card">
        <h1>Admin Dashboard</h1>

        <p>Welcome, {user.email}</p>

        <hr />

        <h2>System Management</h2>

        <div className="doctor">
          <strong>Manage Doctors</strong>
          <span>
            Create and view doctors
          </span>
        </div>

        <div className="doctor">
          <strong>Manage Patients</strong>
          <span>
            View registered patients
          </span>
        </div>

        <div className="doctor">
          <strong>Appointments</strong>
          <span>
            Monitor patient appointments
          </span>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;