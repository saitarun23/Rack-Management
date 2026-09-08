const BASE_URL = "http://localhost:8181/api/products";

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

export async function getAllProducts() {
  const res = await fetch(BASE_URL, { headers: authHeaders() });
  return handleResponse(res);
}

export async function createProduct(data) {
  const res = await fetch(BASE_URL, { method: "POST", headers: authHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}

export async function updateProduct(id, data) {
  const res = await fetch(`${BASE_URL}/${id}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}

export async function deleteProduct(id) {
  const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE", headers: authHeaders() });
  return handleResponse(res);
}

export async function toggleProductStatus(id) {
  const res = await fetch(`${BASE_URL}/${id}/status`, { method: "PATCH", headers: authHeaders() });
  return handleResponse(res);
}