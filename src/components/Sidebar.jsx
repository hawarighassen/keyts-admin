import { NavLink, useNavigate } from 'react-router-dom';
import { logoutAdmin } from '../api.js';

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>RoboKits</h2>
        <span>ADMIN PANEL</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"}
        >
          <span className="nav-icon">⌂</span>
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/robotics-platform"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"}
        >
          <span className="nav-icon">🤖</span>
          <span>Robotics Platform</span>
        </NavLink>

        <NavLink
          to="/workshop-requests"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"}
        >
          <span className="nav-icon">📋</span>
          <span>Workshop Requests</span>
        </NavLink>

        <NavLink
          to="/admin-settings"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"}
        >
          <span className="nav-icon">⚙</span>
          <span>Admin Settings</span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <button className="logout-button" onClick={handleLogout}>
          <span className="nav-icon">↪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
