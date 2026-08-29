import { useState, useEffect } from 'react';
import { fetchAdmins, addAdmin, getCurrentUser, logoutAdmin } from '../api.js';

function AdminSettings() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', name: '', role: 'ADMIN' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const user = getCurrentUser();

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      const data = await fetchAdmins();
      setAdmins(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setAdding(true);

    try {
      const newAdmin = await addAdmin(form);
      setAdmins([newAdmin, ...admins]);
      setSuccess(`Admin ${newAdmin.email} créé avec succès`);
      setForm({ email: '', password: '', name: '', role: 'ADMIN' });
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Admin Settings</h1>
          <p>Manage administrator accounts</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="settings-layout">
        {/* Current admin info */}
        <section className="current-admin-card">
          <h3>Current Session</h3>
          <div className="admin-info-row">
            <span className="info-label">Email</span>
            <span className="info-value">{user?.email || '—'}</span>
          </div>
          <div className="admin-info-row">
            <span className="info-label">Role</span>
            <span className="info-value">
              <span className={`role-badge role-${user?.role?.toLowerCase() || 'unknown'}`}>
                {user?.role || '—'}
              </span>
            </span>
          </div>
          {!isSuperAdmin && (
            <div className="super-admin-note">
              You are not a super admin. Only super admins can add new accounts.
            </div>
          )}
        </section>

        {/* Add admin form */}
        {isSuperAdmin && (
          <section className="add-admin-card">
            <h3>Add New Admin</h3>
            <form onSubmit={handleSubmit} className="add-admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    placeholder="admin@yubokits.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    placeholder="Full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={adding} className="btn-add">
                {adding ? 'Creating...' : 'Create Admin Account'}
              </button>
            </form>
          </section>
        )}

        {/* Admins list */}
        <section className="admins-list-card">
          <h3>All Administrators ({admins.length})</h3>

          {loading && !admins.length ? (
            <div className="loading">Loading...</div>
          ) : (
            <table className="admins-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((a) => (
                  <tr key={a.id}>
                    <td className="email-cell">{a.email}</td>
                    <td>{a.name || '—'}</td>
                    <td>
                      <span className={`role-badge role-${a.role.toLowerCase()}`}>
                        {a.role}
                      </span>
                    </td>
                    <td className="date-cell">
                      {new Date(a.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminSettings;
