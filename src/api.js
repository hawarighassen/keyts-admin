const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getAuthHeader() {
  const token = localStorage.getItem('admin_jwt');
  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

// ── Auth ────────────────────────────────────────────────────────────────

export async function loginAdmin(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Login failed' }));
    throw new Error(err.message || 'Login failed');
  }
  const data = await res.json();
  localStorage.setItem('admin_jwt', data.token);
  localStorage.setItem('admin_user', JSON.stringify(data.user));
  return data.user;
}

export async function logoutAdmin() {
  localStorage.removeItem('admin_jwt');
  localStorage.removeItem('admin_user');
}

// ── Admin CRUD ──────────────────────────────────────────────────────────

export async function fetchAdmins() {
  const res = await fetch(`${API_BASE}/admin`, {
    headers: getAuthHeader(),
  });
  if (!res.ok) throw new Error('Failed to fetch admins');
  return res.json();
}

export async function addAdmin(data) {
  const res = await fetch(`${API_BASE}/admin/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Failed to add admin' }));
    throw new Error(err.message);
  }
  return res.json();
}

// ── Helpers ──────────────────────────────────────────────────────────────

export function getCurrentUser() {
  const raw = localStorage.getItem('admin_user');
  return raw ? JSON.parse(raw) : null;
}

export function isAuthenticated() {
  return !!localStorage.getItem('admin_jwt');
}
