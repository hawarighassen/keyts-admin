const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export async function fetchWorkshopRequests(status) {
  const url = status && status !== 'all'
    ? `${API_BASE}/workshop-requests?status=${status}`
    : `${API_BASE}/workshop-requests`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch workshop requests');
  return res.json();
}

export async function fetchWorkshopStats() {
  const res = await fetch(`${API_BASE}/workshop-requests/stats`);
  if (!res.ok) throw new Error('Failed to fetch workshop stats');
  return res.json();
}

export async function updateWorkshopStatus(id, status) {
  const res = await fetch(`${API_BASE}/workshop-requests/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Status update failed' }));
    throw new Error(err.message || 'Failed to update status');
  }
  return res.json();
}

export async function deleteWorkshopRequest(id) {
  const res = await fetch(`${API_BASE}/workshop-requests/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete workshop request');
  return res.json();
}
