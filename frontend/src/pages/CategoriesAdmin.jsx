import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8181/api/categories";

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

export default function CategoriesAdmin() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ categoryName: "", description: "" });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch(BASE_URL, { headers: authHeaders() });
      setCategories(await handleResponse(res));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setForm({ categoryName: "", description: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.categoryName.trim()) {
      setError("Category name is required");
      return;
    }

    try {
      const url = editingId ? `${BASE_URL}/${editingId}` : BASE_URL;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(form) });
      await handleResponse(res);

      resetForm();
      loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (category) => {
    setForm({ categoryName: category.categoryName, description: category.description || "" });
    setEditingId(category.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this category?")) return;
    try {
      const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE", headers: authHeaders() });
      await handleResponse(res);
      loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await fetch(`${BASE_URL}/${id}/status`, { method: "PATCH", headers: authHeaders() });
      await handleResponse(res);
      loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <h1 style={styles.heading}>Categories</h1>
        <button style={styles.addBtn} onClick={() => { resetForm(); setShowForm(true); }}>
          + Add Category
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {showForm && (
        <form style={styles.form} onSubmit={handleSubmit}>
          <input style={styles.input} name="categoryName" placeholder="Category name" value={form.categoryName} onChange={handleChange} />
          <input style={styles.input} name="description" placeholder="Description (optional)" value={form.description} onChange={handleChange} />
          <div style={styles.formActions}>
            <button style={styles.saveBtn} type="submit">{editingId ? "Update" : "Save"}</button>
            <button style={styles.cancelBtn} type="button" onClick={resetForm}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Description</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td style={styles.td}>{c.categoryName}</td>
                <td style={styles.td}>{c.description || "—"}</td>
                <td style={styles.td}>
                  <span style={c.status === "ACTIVE" ? styles.pillActive : styles.pillInactive}>{c.status}</span>
                </td>
                <td style={styles.td}>
                  <button style={styles.linkBtn} onClick={() => handleEdit(c)}>Edit</button>
                  <button style={styles.linkBtn} onClick={() => handleToggleStatus(c.id)}>
                    {c.status === "ACTIVE" ? "Deactivate" : "Activate"}
                  </button>
                  <button style={{ ...styles.linkBtn, color: "#dc2626" }} onClick={() => handleDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td style={styles.td} colSpan={4}>No categories yet.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

const styles = {
  wrapper: { padding: "32px 40px" },
  headerRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  heading: { fontSize: 22, fontWeight: 600, margin: 0 },
  addBtn: { padding: "8px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  form: { display: "flex", gap: 10, marginBottom: 20, alignItems: "center", flexWrap: "wrap" },
  input: { padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14, minWidth: 220 },
  formActions: { display: "flex", gap: 8 },
  saveBtn: { padding: "8px 16px", background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, cursor: "pointer" },
  cancelBtn: { padding: "8px 16px", background: "#e5e7eb", color: "#333", border: "none", borderRadius: 8, fontSize: 14, cursor: "pointer" },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 8, overflow: "hidden" },
  th: { textAlign: "left", padding: "10px 14px", background: "#f3f4f6", fontSize: 13, color: "#555" },
  td: { padding: "10px 14px", borderTop: "1px solid #eee", fontSize: 14 },
  pillActive: { background: "#dcfce7", color: "#15803d", padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600 },
  pillInactive: { background: "#fee2e2", color: "#b91c1c", padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600 },
  linkBtn: { background: "none", border: "none", color: "#2563eb", fontSize: 13, cursor: "pointer", marginRight: 12, padding: 0 },
};