import { useEffect, useState } from "react";
import { getAllProducts, createProduct, updateProduct, deleteProduct, toggleProductStatus } from "../api/productApi";

const CATEGORIES_URL = "http://localhost:8181/api/categories";

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    partNumber: "", productName: "", categoryId: "", brand: "",
    vehicleModel: "", description: "", unit: "", minimumStock: 0,
  });

  const token = localStorage.getItem("token");

  const loadData = async () => {
    setLoading(true);
    try {
      const [productData, catRes] = await Promise.all([
        getAllProducts(),
        fetch(CATEGORIES_URL, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setProducts(productData);
      setCategories(await catRes.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const resetForm = () => {
    setForm({ partNumber: "", productName: "", categoryId: "", brand: "", vehicleModel: "", description: "", unit: "", minimumStock: 0 });
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "minimumStock" ? Number(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.partNumber.trim() || !form.productName.trim() || !form.categoryId) {
      setError("Part number, product name, and category are required");
      return;
    }

    try {
      const payload = { ...form, categoryId: Number(form.categoryId) };
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      resetForm();
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (p) => {
    setForm({
      partNumber: p.partNumber, productName: p.productName, categoryId: p.category?.id || "",
      brand: p.brand || "", vehicleModel: p.vehicleModel || "", description: p.description || "",
      unit: p.unit || "", minimumStock: p.minimumStock || 0,
    });
    setEditingId(p.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct(id);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await toggleProductStatus(id);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <h1 style={styles.heading}>Products</h1>
        <button style={styles.addBtn} onClick={() => { resetForm(); setShowForm(true); }}>+ Add Product</button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {showForm && (
        <form style={styles.form} onSubmit={handleSubmit}>
          <input style={styles.input} name="partNumber" placeholder="Part number" value={form.partNumber} onChange={handleChange} />
          <input style={styles.input} name="productName" placeholder="Product name" value={form.productName} onChange={handleChange} />
          <select style={styles.input} name="categoryId" value={form.categoryId} onChange={handleChange}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
          </select>
          <input style={styles.input} name="brand" placeholder="Brand" value={form.brand} onChange={handleChange} />
          <input style={styles.input} name="vehicleModel" placeholder="Vehicle model" value={form.vehicleModel} onChange={handleChange} />
          <input style={styles.input} name="unit" placeholder="Unit (e.g. Set, Piece)" value={form.unit} onChange={handleChange} />
          <input style={styles.input} type="number" name="minimumStock" placeholder="Minimum stock" value={form.minimumStock} onChange={handleChange} />
          <input style={{ ...styles.input, minWidth: 300 }} name="description" placeholder="Description" value={form.description} onChange={handleChange} />
          <div style={styles.formActions}>
            <button style={styles.saveBtn} type="submit">{editingId ? "Update" : "Save"}</button>
            <button style={styles.cancelBtn} type="button" onClick={resetForm}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? <p>Loading...</p> : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Part No.</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Brand</th>
              <th style={styles.th}>Min Stock</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td style={styles.td}>{p.partNumber}</td>
                <td style={styles.td}>{p.productName}</td>
                <td style={styles.td}>{p.category?.categoryName || "—"}</td>
                <td style={styles.td}>{p.brand || "—"}</td>
                <td style={styles.td}>{p.minimumStock}</td>
                <td style={styles.td}>
                  <span style={p.status === "ACTIVE" ? styles.pillActive : styles.pillInactive}>{p.status}</span>
                </td>
                <td style={styles.td}>
                  <button style={styles.linkBtn} onClick={() => handleEdit(p)}>Edit</button>
                  <button style={styles.linkBtn} onClick={() => handleToggleStatus(p.id)}>
                    {p.status === "ACTIVE" ? "Deactivate" : "Activate"}
                  </button>
                  <button style={{ ...styles.linkBtn, color: "#dc2626" }} onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td style={styles.td} colSpan={7}>No products yet.</td></tr>}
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