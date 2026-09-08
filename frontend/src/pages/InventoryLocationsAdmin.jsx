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

export default function InventoryLocationsAdmin() {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [racks, setRacks] = useState([]);
  const [shelves, setShelves] = useState([]);
  const [bins, setBins] = useState([]);

  const [form, setForm] = useState({ productId: "", warehouseId: "", rackId: "", shelfId: "", binId: "", quantity: 0 });
  const [error, setError] = useState("");

  const [lookupProductId, setLookupProductId] = useState("");
  const [lookupResult, setLookupResult] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setProducts(await apiFetch(`${BASE}/products`));
        setWarehouses(await apiFetch(`${BASE}/warehouses`));
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  // Cascading loads as each dropdown is picked
  const handleWarehouseChange = async (e) => {
    const warehouseId = e.target.value;
    setForm({ ...form, warehouseId, rackId: "", shelfId: "", binId: "" });
    setRacks([]); setShelves([]); setBins([]);
    if (!warehouseId) return;
    const zones = await apiFetch(`${BASE}/zones?warehouseId=${warehouseId}`);
    const rackLists = await Promise.all(zones.map((z) => apiFetch(`${BASE}/racks?zoneId=${z.id}`)));
    setRacks(rackLists.flat());
  };

  const handleRackChange = async (e) => {
    const rackId = e.target.value;
    setForm({ ...form, rackId, shelfId: "", binId: "" });
    setShelves([]); setBins([]);
    if (!rackId) return;
    setShelves(await apiFetch(`${BASE}/shelves?rackId=${rackId}`));
  };

  const handleShelfChange = async (e) => {
    const shelfId = e.target.value;
    setForm({ ...form, shelfId, binId: "" });
    setBins([]);
    if (!shelfId) return;
    setBins(await apiFetch(`${BASE}/bins?shelfId=${shelfId}`));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "quantity" ? Number(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.productId || !form.binId) {
      setError("Product and bin are required");
      return;
    }

    try {
      await apiFetch(`${BASE}/inventory-locations`, {
        method: "POST",
        body: JSON.stringify({ ...form, productId: Number(form.productId), quantity: form.quantity }),
      });
      setForm({ productId: "", warehouseId: "", rackId: "", shelfId: "", binId: "", quantity: 0 });
      setRacks([]); setShelves([]); setBins([]);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLookup = async () => {
    if (!lookupProductId) return;
    try {
      setLookupResult(await apiFetch(`${BASE}/inventory-locations/product/${lookupProductId}`));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.heading}>Inventory Locations</h1>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Assign product to a bin</h3>
          <form style={styles.form} onSubmit={handleSubmit}>
            <select style={styles.input} name="productId" value={form.productId} onChange={handleChange}>
              <option value="">Select product</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.productName} ({p.partNumber})</option>)}
            </select>

            <select style={styles.input} name="warehouseId" value={form.warehouseId} onChange={handleWarehouseChange}>
              <option value="">Select warehouse</option>
              {warehouses.map((w) => <option key={w.id} value={w.id}>{w.warehouseName}</option>)}
            </select>

            <select style={styles.input} name="rackId" value={form.rackId} onChange={handleRackChange} disabled={!racks.length}>
              <option value="">Select rack</option>
              {racks.map((r) => <option key={r.id} value={r.id}>{r.rackCode}</option>)}
            </select>

            <select style={styles.input} name="shelfId" value={form.shelfId} onChange={handleShelfChange} disabled={!shelves.length}>
              <option value="">Select shelf</option>
              {shelves.map((s) => <option key={s.id} value={s.id}>{s.shelfCode}</option>)}
            </select>

            <select style={styles.input} name="binId" value={form.binId} onChange={handleChange} disabled={!bins.length}>
              <option value="">Select bin</option>
              {bins.map((b) => <option key={b.id} value={b.id}>{b.binCode}</option>)}
            </select>

            <input style={styles.input} type="number" name="quantity" placeholder="Quantity" value={form.quantity} onChange={handleChange} />

            <button style={styles.saveBtn} type="submit">Assign</button>
          </form>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Find a product</h3>
          <div style={styles.lookupRow}>
            <select style={styles.input} value={lookupProductId} onChange={(e) => setLookupProductId(e.target.value)}>
              <option value="">Select product</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.productName}</option>)}
            </select>
            <button style={styles.saveBtn} onClick={handleLookup} type="button">Find</button>
          </div>

          {lookupResult && (
            <div style={styles.lookupResult}>
              <p style={styles.totalLine}>Total stock: <strong>{lookupResult.totalStock}</strong></p>
              {lookupResult.locations.map((loc) => (
                <div key={loc.id} style={styles.locationRow}>
                  {loc.rack.rackCode} → {loc.shelf.shelfCode} → {loc.bin.binCode}: <strong>{loc.quantity}</strong>
                </div>
              ))}
              {lookupResult.locations.length === 0 && <p style={{ color: "#6b7280", fontSize: 13 }}>Not stocked anywhere yet.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { padding: "32px 40px" },
  heading: { fontSize: 22, fontWeight: 600, margin: "0 0 20px" },
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 },
  card: { background: "#fff", borderRadius: 12, padding: 20, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" },
  cardTitle: { fontSize: 15, fontWeight: 600, marginBottom: 14 },
  form: { display: "flex", flexDirection: "column", gap: 10 },
  input: { padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14 },
  saveBtn: { padding: "8px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  lookupRow: { display: "flex", gap: 8, marginBottom: 16 },
  lookupResult: { borderTop: "1px solid #eee", paddingTop: 12 },
  totalLine: { fontSize: 14, marginBottom: 8 },
  locationRow: { fontSize: 13, color: "#374151", padding: "4px 0" },
};