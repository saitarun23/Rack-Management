import { useEffect, useState } from "react";

const BASE = "http://localhost:8181/api";

function authHeaders() {
  const token = localStorage.getItem("token");
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

async function apiFetch(url, options = {}) {
  const res = await fetch(url, { ...options, headers: authHeaders() });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Something went wrong");
  }
  if (res.status === 204) return null;
  return res.json();
}

const LEVELS = {
  warehouses: { label: "Warehouses", endpoint: "warehouses", fields: [{ name: "warehouseName", label: "Warehouse name" }, { name: "location", label: "Location" }] },
  zones: { label: "Zones", endpoint: "zones", parent: { key: "warehouses", field: "warehouseId", label: "Warehouse", nameKey: "warehouseName" }, fields: [{ name: "zoneCode", label: "Zone code" }, { name: "zoneName", label: "Zone name" }] },
  racks: { label: "Racks", endpoint: "racks", parent: { key: "zones", field: "zoneId", label: "Zone", nameKey: "zoneName" }, fields: [{ name: "rackCode", label: "Rack code" }, { name: "rackName", label: "Rack name" }, { name: "description", label: "Description" }] },
  shelves: { label: "Shelves", endpoint: "shelves", parent: { key: "racks", field: "rackId", label: "Rack", nameKey: "rackName" }, fields: [{ name: "shelfCode", label: "Shelf code" }, { name: "shelfNumber", label: "Shelf number" }] },
  bins: { label: "Bins", endpoint: "bins", parent: { key: "shelves", field: "shelfId", entityKey: "shelf", label: "Shelf", nameKey: "shelfCode" }, fields: [{ name: "binCode", label: "Bin code" }, { name: "capacity", label: "Capacity" }] },};

export default function RackHierarchyAdmin() {
  const [activeTab, setActiveTab] = useState("warehouses");
  const [data, setData] = useState({ warehouses: [], zones: [], racks: [], shelves: [], bins: [] });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});

  const loadAll = async () => {
    try {
      const [warehouses, zones, racks, shelves, bins] = await Promise.all(
        Object.values(LEVELS).map((l) => apiFetch(`${BASE}/${l.endpoint}`))
      );
      setData({ warehouses, zones, racks, shelves, bins });
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const level = LEVELS[activeTab];
  const rows = data[activeTab] || [];

  const resetForm = () => {
    setForm({});
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { ...form };
      if (level.parent) payload[level.parent.field] = Number(payload[level.parent.field]);

      const url = editingId ? `${BASE}/${level.endpoint}/${editingId}` : `${BASE}/${level.endpoint}`;
      const method = editingId ? "PUT" : "POST";
      await apiFetch(url, { method, body: JSON.stringify(payload) });

      resetForm();
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (row) => {
    const initial = {};
    level.fields.forEach((f) => { initial[f.name] = row[f.name] || ""; });
    if (level.parent) initial[level.parent.field] = row[level.parent.entityKey || level.parent.key.slice(0, -1)]?.id || "";    setForm(initial);
    setEditingId(row.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm(`Delete this ${level.label.toLowerCase().slice(0, -1)}?`)) return;
    try {
      await apiFetch(`${BASE}/${level.endpoint}/${id}`, { method: "DELETE" });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const parentOptions = level.parent ? data[level.parent.key] : [];
  const parentSingular = level.parent ? (level.parent.entityKey || level.parent.key.slice(0, -1)) : null;
  return (
    <div style={styles.wrapper}>
      <h1 style={styles.heading}>Rack Hierarchy</h1>

      <div style={styles.tabs}>
        {Object.entries(LEVELS).map(([key, l]) => (
          <button
            key={key}
            style={activeTab === key ? styles.tabActive : styles.tab}
            onClick={() => { setActiveTab(key); resetForm(); }}
          >
            {l.label}
          </button>
        ))}
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.headerRow}>
        <button style={styles.addBtn} onClick={() => { resetForm(); setShowForm(true); }}>
          + Add {level.label.slice(0, -1)}
        </button>
      </div>

      {showForm && (
        <form style={styles.form} onSubmit={handleSubmit}>
          {level.parent && (
            <select
              style={styles.input}
              name={level.parent.field}
              value={form[level.parent.field] || ""}
              onChange={handleChange}
            >
              <option value="">Select {level.parent.label}</option>
              {parentOptions.map((p) => (
                <option key={p.id} value={p.id}>{p[level.parent.nameKey]}</option>
              ))}
            </select>
          )}
          {level.fields.map((f) => (
            <input
              key={f.name}
              style={styles.input}
              name={f.name}
              placeholder={f.label}
              value={form[f.name] || ""}
              onChange={handleChange}
            />
          ))}
          <div style={styles.formActions}>
            <button style={styles.saveBtn} type="submit">{editingId ? "Update" : "Save"}</button>
            <button style={styles.cancelBtn} type="button" onClick={resetForm}>Cancel</button>
          </div>
        </form>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            {level.parent && <th style={styles.th}>{level.parent.label}</th>}
            {level.fields.map((f) => <th key={f.name} style={styles.th}>{f.label}</th>)}
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
                {level.parent && <td style={styles.td}>{row[parentSingular]?.[level.parent.nameKey] || "—"}</td>}              {level.fields.map((f) => <td key={f.name} style={styles.td}>{row[f.name] ?? "—"}</td>)}
              <td style={styles.td}>
                <button style={styles.linkBtn} onClick={() => handleEdit(row)}>Edit</button>
                <button style={{ ...styles.linkBtn, color: "#dc2626" }} onClick={() => handleDelete(row.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td style={styles.td} colSpan={level.fields.length + (level.parent ? 2 : 1)}>None yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  wrapper: { padding: "32px 40px" },
  heading: { fontSize: 22, fontWeight: 600, margin: "0 0 16px" },
  tabs: { display: "flex", gap: 4, marginBottom: 20, borderBottom: "1px solid #e5e7eb" },
  tab: { padding: "8px 16px", background: "none", border: "none", borderBottom: "2px solid transparent", fontSize: 14, cursor: "pointer", color: "#6b7280" },
  tabActive: { padding: "8px 16px", background: "none", border: "none", borderBottom: "2px solid #2563eb", fontSize: 14, cursor: "pointer", color: "#2563eb", fontWeight: 600 },
  headerRow: { marginBottom: 16 },
  addBtn: { padding: "8px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  form: { display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" },
  input: { padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14, minWidth: 180 },
  formActions: { display: "flex", gap: 8 },
  saveBtn: { padding: "8px 16px", background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, cursor: "pointer" },
  cancelBtn: { padding: "8px 16px", background: "#e5e7eb", color: "#333", border: "none", borderRadius: 8, fontSize: 14, cursor: "pointer" },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 8, overflow: "hidden" },
  th: { textAlign: "left", padding: "10px 14px", background: "#f3f4f6", fontSize: 13, color: "#555" },
  td: { padding: "10px 14px", borderTop: "1px solid #eee", fontSize: 14 },
  linkBtn: { background: "none", border: "none", color: "#2563eb", fontSize: 13, cursor: "pointer", marginRight: 12, padding: 0 },
};