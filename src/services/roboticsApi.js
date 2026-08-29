const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export async function getProjects() {
  const res = await fetch(`${API_BASE}/robotics-projects`);
  if (!res.ok) throw new Error('Failed to fetch robotics projects');
  return res.json();
}

export async function getProject(id) {
  const res = await fetch(`${API_BASE}/robotics-projects/${id}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error('Project not found');
    throw new Error('Failed to fetch project');
  }
  return res.json();
}

export async function createProject(data) {
  const res = await fetch(`${API_BASE}/robotics-projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Validation failed' }));
    throw new Error(err.message || 'Failed to create project');
  }
  return res.json();
}

export async function updateProject(id, data) {
  const res = await fetch(`${API_BASE}/robotics-projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error('Project not found');
    const err = await res.json().catch(() => ({ message: 'Update failed' }));
    throw new Error(err.message || 'Failed to update project');
  }
  return res.json();
}

export async function deleteProject(id) {
  const res = await fetch(`${API_BASE}/robotics-projects/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error('Project not found');
    throw new Error('Failed to delete project');
  }
  return res.json();
}

export async function updateProjectStatus(id, status) {
  const res = await fetch(`${API_BASE}/robotics-projects/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error('Project not found');
    const err = await res.json().catch(() => ({ message: 'Status update failed' }));
    throw new Error(err.message || 'Failed to update status');
  }
  return res.json();
}
