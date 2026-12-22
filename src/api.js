const API_BASE = (import.meta.env?.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');
const TOKEN_KEY = 'admin_jwt';
const USER_KEY = 'admin_user';
const ADMIN_ROLES = new Set(['ADMIN', 'SUPER_ADMIN']);
export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';
export const AUTH_PROFILE_UPDATED_EVENT = 'auth:profile-updated';

function decodeBase64Url(segment) {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function parseJwtPayload(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((part) => !part)) return null;

  try {
    const payload = JSON.parse(decodeBase64Url(parts[1]));
    return payload && typeof payload === 'object' ? payload : null;
  } catch {
    return null;
  }
}

export function isTokenValid(token) {
  const payload = parseJwtPayload(token);
  if (!payload || !payload.sub) return false;
  if (!ADMIN_ROLES.has(payload.role)) return false;
  if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
    return false;
  }
  return true;
}

function getValidToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  if (!isTokenValid(token)) {
    logoutAdmin();
    return null;
  }
  return token;
}

function notifyUnauthorized() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
  }
}

function getAuthHeader() {
  const token = getValidToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function authFetch(path, options = {}) {
  const authHeaders = getAuthHeader();
  if (!authHeaders.Authorization) {
    notifyUnauthorized();
    throw new Error('Authentication required');
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...authHeaders,
    },
  });

  if (res.status === 401) {
    logoutAdmin();
    notifyUnauthorized();
    const err = await res.json().catch(() => ({ message: 'Session expired. Please log in again.' }));
    throw new Error(err.message || 'Session expired. Please log in again.');
  }

  return res;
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
  if (!isTokenValid(data?.token) || !ADMIN_ROLES.has(data?.user?.role)) {
    logoutAdmin();
    throw new Error('Invalid administrator authentication response');
  }
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

export async function logoutAdmin() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// ── Admin CRUD ──────────────────────────────────────────────────────────

export async function fetchAdmins() {
  const res = await authFetch('/admin');
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Failed to fetch admins' }));
    throw new Error(err.message || 'Failed to fetch admins');
  }
  return res.json();
}

function notifyProfileUpdated(user) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_PROFILE_UPDATED_EVENT, { detail: user }));
  }
}

export async function updateAdminProfile(data) {
  const res = await authFetch('/admin/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Failed to update profile' }));
    const message = Array.isArray(err.message) ? err.message.join(', ') : err.message;
    throw new Error(message || 'Failed to update profile');
  }
  const result = await res.json();
  if (isTokenValid(result?.token)) {
    localStorage.setItem(TOKEN_KEY, result.token);
  }
  if (result?.user) {
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    notifyProfileUpdated(result.user);
  }
  return result.user;
}

export async function deleteAdmin(id) {
  const res = await authFetch(`/admin/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Failed to delete admin' }));
    const message = Array.isArray(err.message) ? err.message.join(', ') : err.message;
    throw new Error(message || 'Failed to delete admin');
  }
  return res.json();
}

export async function addAdmin(data) {
  const res = await authFetch('/admin/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Failed to add admin' }));
    throw new Error(err.message || 'Failed to add admin');
  }
  return res.json();
}

// ── Helpers ──────────────────────────────────────────────────────────────

export function getCurrentUser() {
  if (!getValidToken()) {
    return null;
  }
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getValidToken());
}
