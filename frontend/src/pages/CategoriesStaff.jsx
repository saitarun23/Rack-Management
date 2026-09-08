import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8181/api/categories";

function authHeaders() {
  const token = localStorage.getItem("token");
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export default function CategoriesStaff() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(BASE_URL, { headers: authHeaders() });
        if (!res.ok) throw new Error("Failed to load categories");
        setCategories(await res.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.heading}>Categories</h1>
      <p style={styles.subtext}>View only — contact an admin to add or edit categories.</p>

      {error && <div style={styles.error}>{error}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Description</th>
              <th style={styles.th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td style={styles.td}>{c.categoryName}</td>
                <td style={styles.td}>{c.description || "—"}</td>
                <td style={styles.td}>
                  <span style={c.status === "ACTIVE" ? styles.pillActive : styles.pillInactive}>
                    {c.status}
                  </span>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td style={styles.td} colSpan={3}>No categories yet.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

const styles = {
  wrapper: { padding: "32px 40px" },
  heading: { fontSize: 22, fontWeight: 600, margin: 0 },
  subtext: { color: "#6b7280", fontSize: 13, marginTop: 4, marginBottom: 20 },
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 8, overflow: "hidden" },
  th: { textAlign: "left", padding: "10px 14px", background: "#f3f4f6", fontSize: 13, color: "#555" },
  td: { padding: "10px 14px", borderTop: "1px solid #eee", fontSize: 14 },
  pillActive: { background: "#dcfce7", color: "#15803d", padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600 },
  pillInactive: { background: "#fee2e2", color: "#b91c1c", padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600 },
};