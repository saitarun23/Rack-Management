import { useEffect, useState } from "react";
import { getAllUsers, createUser, updateUser, deleteUser, toggleUserStatus } from "../api/userApi";

export default function UsersAdmin() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ username: "", password: "", fullName: "", role: "INVENTORY_STAFF" });

  const loadUsers = async () => {
    setLoading(true);
    try {
      setUsers(await getAllUsers());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const resetForm = () => {
    setForm({ username: "", password: "", fullName: "", role: "INVENTORY_STAFF" });
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.username.trim() || !form.fullName.trim()) {
      setError("Username and full name are required");
      return;
    }
    if (!editingId && (!form.password || form.password.length < 6)) {
      setError("Password must be at least 6 characters for a new user");
      return;
    }

    try {
      if (editingId) {
        // password left blank on edit = keep existing (UserService already handles this)
        await updateUser(editingId, form);
      } else {
        await createUser(form);
      }
      resetForm();
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (u) => {
    setForm({ username: u.username, password: "", fullName: u.fullName, role: u.role });
    setEditingId(u.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (id === currentUser.userId) {
      setError("You can't delete your own account");
      return;
    }
    if (!confirm("Delete this user?")) return;
    try {
      await deleteUser(id);
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleStatus = async (id) => {
    if (id === currentUser.userId) {
      setError("You can't deactivate your own account");
      return;
    }
    try {
      await toggleUserStatus(id);
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <h1 style={styles.heading}>Users</h1>
        <button style={styles.addBtn} onClick={() => { resetForm(); setShowForm(true); }}>+ Add User</button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {showForm && (
        <form style={styles.form} onSubmit={handleSubmit}>
          <input style={styles.input} name="fullName" placeholder="Full name" value={form.fullName} onChange={handleChange} />
          <input style={styles.input} name="username" placeholder="Username" value={form.username} onChange={handleChange} disabled={!!editingId} />
          <input
            style={styles.input}
            type="password"
            name="password"
            placeholder={editingId ? "New password (leave blank to keep current)" : "Password"}
            value={form.password}
            onChange={handleChange}
          />
          <select style={styles.input} name="role" value={form.role} onChange={handleChange}>
            <option value="INVENTORY_STAFF">Inventory staff</option>
            <option value="ADMIN">Admin</option>
          </select>
          <div style={styles.formActions}>
            <button style={styles.saveBtn} type="submit">{editingId ? "Update" : "Create"}</button>
            <button style={styles.cancelBtn} type="button" onClick={resetForm}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? <p>Loading...</p> : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Full Name</th>
              <th style={styles.th}>Username</th>
              <th style={styles.th}>Role</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={styles.td}>{u.fullName}{u.id === currentUser.userId && " (you)"}</td>
                <td style={styles.td}>{u.username}</td>
                <td style={styles.td}>{u.role}</td>
                <td style={styles.td}>
                  <span style={u.status === "ACTIVE" ? styles.pillActive : styles.pillInactive}>{u.status}</span>
                </td>
                <td style={styles.td}>
                  <button style={styles.linkBtn} onClick={() => handleEdit(u)}>Edit</button>
                  <button style={styles.linkBtn} onClick={() => handleToggleStatus(u.id)}>
                    {u.status === "ACTIVE" ? "Deactivate" : "Activate"}
                  </button>
                  <button style={{ ...styles.linkBtn, color: "#dc2626" }} onClick={() => handleDelete(u.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {users.length === 0 && <tr><td style={styles.td} colSpan={5}>No users yet.</td></tr>}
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
  form: { display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" },
  input: { padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14, minWidth: 160 },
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