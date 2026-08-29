import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchWorkshopStats } from '../services/workshopsApi.js';

function Dashboard() {
  const [stats, setStats] = useState({ total: 0, pending: 0 });

  useEffect(() => {
    fetchWorkshopStats().then(setStats).catch(() => {});
  }, []);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your RoboKits administration panel.</p>
        </div>
      </div>

      <section className="welcome-card">
        <div>
          <span className="welcome-label">ROBO KITS ADMIN</span>
          <h2>Welcome back 👋</h2>
          <p>
            Manage your robotics platform, workshop requests and projects from one place.
          </p>
        </div>
      </section>

      <section className="quick-actions">
        <Link to="/workshop-requests" className="action-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="action-icon">📋</div>
          <div className="action-content">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3>Workshop Requests</h3>
              {stats.pending > 0 && (
                <span style={{
                  background: '#fef3c7',
                  color: '#b45309',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: '700',
                  border: '1px solid #fde68a',
                }}>
                  {stats.pending} pending
                </span>
              )}
            </div>
            <p>Review and quote school and institution workshop requests.</p>
            <span className="action-link">View requests ({stats.total}) →</span>
          </div>
        </Link>

        <Link to="/robotics-platform" className="action-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="action-icon">🤖</div>
          <div className="action-content">
            <h3>Robotics Platform</h3>
            <p>Add, edit and publish robotics kits, code and instructions.</p>
            <span className="action-link">Manage projects →</span>
          </div>
        </Link>

        <Link to="/admin-settings" className="action-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="action-icon">⚙️</div>
          <div className="action-content">
            <h3>Admin Settings</h3>
            <p>Manage administrator accounts and security settings.</p>
            <span className="action-link">Open settings →</span>
          </div>
        </Link>
      </section>
    </div>
  );
}

export default Dashboard;
