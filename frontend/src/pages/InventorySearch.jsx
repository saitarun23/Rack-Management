import { useEffect, useState, useRef } from "react";

const BASE = "http://localhost:8181/api";

function authHeaders() {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
}

async function apiFetch(url) {
  const res = await fetch(url, { headers: authHeaders() });
  if (!res.ok) throw new Error("Search failed");
  return res.json();
}

const STOCK_STATUSES = [
  { value: "", label: "All" },
  { value: "IN_STOCK", label: "In Stock" },
  { value: "LOW_STOCK", label: "Low Stock" },
  { value: "OUT_OF_STOCK", label: "Out of Stock" },
];

export default function InventorySearch() {
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [racks, setRacks] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [rackId, setRackId] = useState("");
  const [stockStatus, setStockStatus] = useState("");

  const [results, setResults] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const debounceRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        setCategories(await apiFetch(`${BASE}/categories`));
        setRacks(await apiFetch(`${BASE}/racks`));
        setAllProducts(await apiFetch(`${BASE}/products`));
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  const brands = [...new Set(allProducts.map((p) => p.brand).filter(Boolean))];
  const vehicleModels = [...new Set(allProducts.map((p) => p.vehicleModel).filter(Boolean))];

  const runSearch = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (query) params.set("query", query);
      if (categoryId) params.set("categoryId", categoryId);
      if (brand) params.set("brand", brand);
      if (vehicleModel) params.set("vehicleModel", vehicleModel);
      if (rackId) params.set("rackId", rackId);
      if (stockStatus) params.set("stockStatus", stockStatus);

      setResults(await apiFetch(`${BASE}/search/products?${params.toString()}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial load: show everything before the user types anything
  useEffect(() => { runSearch(); }, []); // eslint-disable-line

  // NEW: live search as you type, debounced so it doesn't fire on every keystroke
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      runSearch();
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [query]); // eslint-disable-line

  const statusPill = (status) => {
    if (status === "IN_STOCK") return { background: "#dcfce7", color: "#15803d" };
    if (status === "LOW_STOCK") return { background: "#fef3c7", color: "#b45309" };
    return { background: "#fee2e2", color: "#b91c1c" };
  };

  const statusLabel = { IN_STOCK: "In Stock", LOW_STOCK: "Low Stock", OUT_OF_STOCK: "Out of Stock" };

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.heading}>Inventory Search</h1>

      <div style={styles.searchRow}>
        <input
          style={{ ...styles.input, flex: 1 }}
          placeholder="Search part number / name / brand / vehicle / rack / bin"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button style={styles.searchBtn} onClick={runSearch}>Search</button>
      </div>

      <div style={styles.filterRow}>
        <select style={styles.input} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
        </select>

        <select style={styles.input} value={brand} onChange={(e) => setBrand(e.target.value)}>
          <option value="">All brands</option>
          {brands.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>

        <select style={styles.input} value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)}>
          <option value="">All vehicles</option>
          {vehicleModels.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>

        <select style={styles.input} value={rackId} onChange={(e) => setRackId(e.target.value)}>
          <option value="">All racks</option>
          {racks.map((r) => <option key={r.id} value={r.id}>{r.rackCode}</option>)}
        </select>

        <select style={styles.input} value={stockStatus} onChange={(e) => setStockStatus(e.target.value)}>
          {STOCK_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>

        <button style={styles.applyBtn} onClick={runSearch}>Apply Filters</button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <p style={styles.resultCount}>
        {loading ? "Searching..." : `${results.length} product${results.length === 1 ? "" : "s"} found`}
      </p>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Product</th>
            <th style={styles.th}>Part No.</th>
            <th style={styles.th}>Category</th>
            <th style={styles.th}>Stock</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Location</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <>
              <tr key={r.id} style={{ cursor: r.locations.length > 1 ? "pointer" : "default" }}
                  onClick={() => r.locations.length > 1 && setExpandedId(expandedId === r.id ? null : r.id)}>
                <td style={styles.td}>{r.productName}</td>
                <td style={styles.td}>{r.partNumber}</td>
                <td style={styles.td}>{r.categoryName || "—"}</td>
                <td style={styles.td}>{r.totalStock}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.pill, ...statusPill(r.stockStatus) }}>{statusLabel[r.stockStatus]}</span>
                </td>
                <td style={styles.td}>
                  {r.locations.length === 0 && "Not stocked"}
                  {r.locations.length === 1 && `${r.locations[0].rackCode}-${r.locations[0].shelfCode}-${r.locations[0].binCode}`}
                  {r.locations.length > 1 && `${r.locations.length} locations (click to view)`}
                </td>
              </tr>
              {expandedId === r.id && r.locations.map((loc, i) => (
                <tr key={`${r.id}-${i}`} style={styles.subRow}>
                  <td style={styles.td} colSpan={5}></td>
                  <td style={styles.td}>{loc.rackCode}-{loc.shelfCode}-{loc.binCode}: <strong>{loc.quantity}</strong></td>
                </tr>
              ))}
            </>
          ))}
          {results.length === 0 && !loading && (
            <tr><td style={styles.td} colSpan={6}>No products match your search.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  wrapper: { padding: "32px 40px" },
  heading: { fontSize: 22, fontWeight: 600, margin: "0 0 16px" },
  searchRow: { display: "flex", gap: 10, marginBottom: 12 },
  filterRow: { display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" },
  input: { padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14 },
  searchBtn: { padding: "8px 20px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  applyBtn: { padding: "8px 16px", background: "#111827", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, cursor: "pointer" },
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  resultCount: { fontSize: 13, color: "#6b7280", marginBottom: 10 },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 8, overflow: "hidden" },
  th: { textAlign: "left", padding: "10px 14px", background: "#f3f4f6", fontSize: 13, color: "#555" },
  td: { padding: "10px 14px", borderTop: "1px solid #eee", fontSize: 14 },
  pill: { padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600 },
  subRow: { background: "#f9fafb" },
};