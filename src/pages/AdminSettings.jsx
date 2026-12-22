import { useState, useEffect } from 'react';
import {
  fetchAdmins,
  addAdmin,
  updateAdminProfile,
  deleteAdmin,
  getCurrentUser,
} from '../api.js';

function AdminSettings() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [user, setUser] = useState(() => getCurrentUser());
  const [profileForm, setProfileForm] = useState(() => {
    const current = getCurrentUser();
    return {
      name: current?.name || '',
      email: current?.email || '',
      password: '',
    };
  });
  const [form, setForm] = useState({ email: '', password: '', name: '', role: 'ADMIN' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingProfile(true);

    try {
      const payload = {
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      };
      if (profileForm.password.trim()) {
        payload.password = profileForm.password.trim();
      }

      const updatedUser = await updateAdminProfile(payload);
      setUser(updatedUser);
      setProfileForm({
        name: updatedUser?.name || '',
        email: updatedUser?.email || '',
        password: '',
      });
      setAdmins((prev) =>
        prev.map((admin) => (admin.id === updatedUser.id ? { ...admin, ...updatedUser } : admin)),
      );
      setSuccess('Profil mis à jour avec succès');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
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

  const handleDeleteAdmin = async (admin) => {
    if (!confirm(`Supprimer le compte "${admin.email}" ?`)) return;
    setError('');
    setSuccess('');
    setDeletingId(admin.id);

    try {
      await deleteAdmin(admin.id);
      setAdmins((prev) => prev.filter((item) => item.id !== admin.id));
      setSuccess(`Compte ${admin.email} supprimé avec succès`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId('');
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
            <span className="info-label">Name</span>
            <span className="info-value">{user?.name || '—'}</span>
          </div>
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
              You are not a super admin. Only super admins can add or delete accounts.
            </div>
          )}
        </section>

        <div className="settings-main-col">
          {/* Edit own profile */}
          <section className="add-admin-card">
            <h3>Modifier Mon Profil</h3>
            <form onSubmit={handleProfileSubmit} className="add-admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Nom</label>
                  <input
                    type="text"
                    placeholder="Full name"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    placeholder="super@yubokits.com"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Nouveau Code (Mot de passe)</label>
                <input
                  type="password"
                  placeholder="Laisser vide pour conserver le code actuel (min 6 caractères)"
                  value={profileForm.password}
                  onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                  minLength={6}
                />
              </div>

              <button type="submit" disabled={savingProfile} className="btn-add">
                {savingProfile ? 'Enregistrement...' : 'Mettre à jour le profil'}
              </button>
            </form>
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
                    {isSuperAdmin && <th>Actions</th>}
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
                      {isSuperAdmin && (
                        <td>
                          {a.id !== user?.id ? (
                            <button
                              type="button"
                              className="btn-delete btn-delete-sm"
                              disabled={deletingId === a.id}
                              onClick={() => handleDeleteAdmin(a)}
                            >
                              {deletingId === a.id ? 'Suppression...' : 'Supprimer'}
                            </button>
                          ) : (
                            <span className="date-cell">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;
