import { useEffect, useState } from "react";
import { getAllProducts } from "../api/productApi";

export default function ProductsStaff() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setProducts(await getAllProducts());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.heading}>Products</h1>
      <p style={styles.subtext}>View only — contact an admin to add or edit products.</p>

      {error && <div style={styles.error}>{error}</div>}

      {loading ? <p>Loading...</p> : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Part No.</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Brand</th>
              <th style={styles.th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td style={styles.td}>{p.partNumber}</td>
                <td style={styles.td}>{p.productName}</td>
                <td style={styles.td}>{p.category?.categoryName || "—"}</td>
                <td style={styles.td}>{p.brand || "—"}</td>
                <td style={styles.td}>
                  <span style={p.status === "ACTIVE" ? styles.pillActive : styles.pillInactive}>{p.status}</span>
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td style={styles.td} colSpan={5}>No products yet.</td></tr>}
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