const BASE = "http://localhost:8181/api";

function authHeaders() {
  const token = localStorage.getItem("token");
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

async function handleResponse(res) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Something went wrong");
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function getAllUsers() {
  const res = await fetch(`${BASE}/users`, { headers: authHeaders() });
  return handleResponse(res);
}

export async function createUser(data) {
  const res = await fetch(`${BASE}/auth/signup`, { method: "POST", headers: authHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}

export async function updateUser(id, data) {
  const res = await fetch(`${BASE}/users/${id}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}

export async function deleteUser(id) {
  const res = await fetch(`${BASE}/users/${id}`, { method: "DELETE", headers: authHeaders() });
  return handleResponse(res);
}

export async function toggleUserStatus(id) {
  const res = await fetch(`${BASE}/users/${id}/status`, { method: "PATCH", headers: authHeaders() });
  return handleResponse(res);
}