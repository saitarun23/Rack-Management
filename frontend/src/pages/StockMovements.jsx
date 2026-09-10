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
  return res.json();
}

function BinPicker({ label, value, onChange, warehouses }) {
  const [warehouseId, setWarehouseId] = useState("");
  const [racks, setRacks] = useState([]);
  const [rackId, setRackId] = useState("");
  const [shelves, setShelves] = useState([]);
  const [shelfId, setShelfId] = useState("");
  const [bins, setBins] = useState([]);

  const onWarehouse = async (e) => {
    const id = e.target.value;
    setWarehouseId(id); setRackId(""); setShelfId(""); setRacks([]); setShelves([]); setBins([]);
    onChange("");
    if (!id) return;
    const zones = await apiFetch(`${BASE}/zones?warehouseId=${id}`);
    const rackLists = await Promise.all(zones.map((z) => apiFetch(`${BASE}/racks?zoneId=${z.id}`)));
    setRacks(rackLists.flat());
  };

  const onRack = async (e) => {
    const id = e.target.value;
    setRackId(id); setShelfId(""); setShelves([]); setBins([]);
    onChange("");
    if (!id) return;
    setShelves(await apiFetch(`${BASE}/shelves?rackId=${id}`));
  };

  const onShelf = async (e) => {
    const id = e.target.value;
    setShelfId(id); setBins([]);
    onChange("");
    if (!id) return;
    setBins(await apiFetch(`${BASE}/bins?shelfId=${id}`));
  };

  return (
    <div style={styles.binPicker}>
      <span style={styles.binPickerLabel}>{label}</span>
      <select style={styles.input} value={warehouseId} onChange={onWarehouse}>
        <option value="">Warehouse</option>
        {warehouses.map((w) => <option key={w.id} value={w.id}>{w.warehouseName}</option>)}
      </select>
      <select style={styles.input} value={rackId} onChange={onRack} disabled={!racks.length}>
        <option value="">Rack</option>
        {racks.map((r) => <option key={r.id} value={r.id}>{r.rackCode}</option>)}
      </select>
      <select style={styles.input} value={shelfId} onChange={onShelf} disabled={!shelves.length}>
        <option value="">Shelf</option>
        {shelves.map((s) => <option key={s.id} value={s.id}>{s.shelfCode}</option>)}
      </select>
      <select style={styles.input} value={value} onChange={(e) => onChange(e.target.value)} disabled={!bins.length}>
        <option value="">Bin</option>
        {bins.map((b) => <option key={b.id} value={b.id}>{b.binCode}</option>)}
      </select>
    </div>
  );
}

export default function StockMovements() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "ADMIN";

  const tabs = isAdmin
    ? ["Stock In", "Stock Out", "Transfer", "Adjustment"]
    : ["Stock In", "Stock Out", "Transfer"];

  const [activeTab, setActiveTab] = useState("Stock In");
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [productId, setProductId] = useState("");
  const [binId, setBinId] = useState("");
  const [fromBinId, setFromBinId] = useState("");
  const [toBinId, setToBinId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reference, setReference] = useState("");

  // NEW: current locations for whichever product is selected
  const [productLocations, setProductLocations] = useState(null);
  const [locationsLoading, setLocationsLoading] = useState(false);

  const loadInitial = async () => {
    try {
      setProducts(await apiFetch(`${BASE}/products`));
      setWarehouses(await apiFetch(`${BASE}/warehouses`));
      setHistory(await apiFetch(`${BASE}/stock-movements`));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { loadInitial(); }, []);

  // NEW: whenever productId changes, fetch its current stock locations automatically
  useEffect(() => {
    if (!productId) {
      setProductLocations(null);
      return;
    }
    setLocationsLoading(true);
    apiFetch(`${BASE}/inventory-locations/product/${productId}`)
      .then(setProductLocations)
      .catch((err) => setError(err.message))
      .finally(() => setLocationsLoading(false));
  }, [productId]);

  const resetForm = () => {
    setProductId(""); setBinId(""); setFromBinId(""); setToBinId(""); setQuantity(""); setReference("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (!productId || !quantity) {
      setError("Product and quantity are required");
      return;
    }

    try {
      let endpoint, payload;

      if (activeTab === "Stock In") {
        if (!binId) return setError("Select a bin");
        endpoint = "stock-in";
        payload = { productId: Number(productId), binId: Number(binId), quantity: Number(quantity), reference };
      } else if (activeTab === "Stock Out") {
        if (!binId) return setError("Select a bin");
        endpoint = "stock-out";
        payload = { productId: Number(productId), binId: Number(binId), quantity: Number(quantity), reference };
      } else if (activeTab === "Transfer") {
        if (!fromBinId || !toBinId) return setError("Select both source and destination bins");
        endpoint = "transfer";
        payload = { productId: Number(productId), fromBinId: Number(fromBinId), toBinId: Number(toBinId), quantity: Number(quantity), reference };
      } else {
        if (!binId) return setError("Select a bin");
        endpoint = "adjustment";
        payload = { productId: Number(productId), binId: Number(binId), quantity: Number(quantity), reference };
      }

      await apiFetch(`${BASE}/stock-movements/${endpoint}`, { method: "POST", body: JSON.stringify(payload) });
      setSuccess(`${activeTab} recorded successfully`);
      resetForm();
      loadInitial();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.heading}>Stock Movements</h1>

      <div style={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab}
            style={activeTab === tab ? styles.tabActive : styles.tab}
            onClick={() => { setActiveTab(tab); resetForm(); setError(""); setSuccess(""); }}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      <form style={styles.form} onSubmit={handleSubmit}>
        <select style={styles.input} value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">Select product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.productName} ({p.partNumber})</option>)}
        </select>

        {(activeTab === "Stock In" || activeTab === "Stock Out" || activeTab === "Adjustment") && (
          <BinPicker label="Bin" value={binId} onChange={setBinId} warehouses={warehouses} />
        )}

        {activeTab === "Transfer" && (
          <>
            <BinPicker label="From" value={fromBinId} onChange={setFromBinId} warehouses={warehouses} />
            <BinPicker label="To" value={toBinId} onChange={setToBinId} warehouses={warehouses} />
          </>
        )}

        <input
          style={styles.input}
          type="number"
          placeholder={activeTab === "Adjustment" ? "Delta (e.g. -3 or +5)" : "Quantity"}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
        <input style={styles.input} placeholder="Reference (optional)" value={reference} onChange={(e) => setReference(e.target.value)} />

        <button style={styles.saveBtn} type="submit">Submit {activeTab}</button>
      </form>

      {/* NEW: auto-shown current location panel, appears right after picking a product */}
      {productId && (
        <div style={styles.locationPanel}>
          {locationsLoading && <p style={{ fontSize: 13, color: "#6b7280" }}>Checking current stock...</p>}
          {!locationsLoading && productLocations && (
            <>
              <div style={styles.locationHeader}>
                Currently in stock: <strong>{productLocations.totalStock}</strong> total
              </div>
              {productLocations.locations.length === 0 && (
                <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>Not stocked anywhere yet — use Stock In to place it.</p>
              )}
              {productLocations.locations.map((loc) => (
                <div key={loc.id} style={styles.locationRow}>
                  {loc.rack.rackCode} → {loc.shelf.shelfCode} → {loc.bin.binCode}: <strong>{loc.quantity}</strong>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      <h3 style={styles.historyTitle}>Recent movements</h3>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Product</th>
            <th style={styles.th}>Type</th>
            <th style={styles.th}>Qty</th>
            <th style={styles.th}>From</th>
            <th style={styles.th}>To</th>
            <th style={styles.th}>By</th>
            <th style={styles.th}>When</th>
          </tr>
        </thead>
        <tbody>
          {history.map((m) => (
            <tr key={m.id}>
              <td style={styles.td}>{m.product?.productName}</td>
              <td style={styles.td}>{m.movementType}</td>
              <td style={styles.td}>{m.quantity}</td>
              <td style={styles.td}>{m.fromLocation || "—"}</td>
              <td style={styles.td}>{m.toLocation || "—"}</td>
              <td style={styles.td}>{m.performedBy}</td>
              <td style={styles.td}>{m.createdAt ? new Date(m.createdAt).toLocaleString() : "—"}</td>
            </tr>
          ))}
          {history.length === 0 && <tr><td style={styles.td} colSpan={7}>No movements yet.</td></tr>}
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
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  success: { background: "#dcfce7", color: "#15803d", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  form: { display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-start", background: "#fff", padding: 20, borderRadius: 12, marginBottom: 16 },
  input: { padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14, minWidth: 160 },
  binPicker: { display: "flex", flexDirection: "column", gap: 6 },
  binPickerLabel: { fontSize: 12, color: "#6b7280", fontWeight: 600 },
  saveBtn: { padding: "8px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer", alignSelf: "flex-end" },
  locationPanel: { background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "12px 16px", marginBottom: 28 },
  locationHeader: { fontSize: 14, marginBottom: 6 },
  locationRow: { fontSize: 13, color: "#374151", padding: "2px 0" },
  historyTitle: { fontSize: 15, fontWeight: 600, marginBottom: 12 },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 8, overflow: "hidden" },
  th: { textAlign: "left", padding: "10px 14px", background: "#f3f4f6", fontSize: 13, color: "#555" },
  td: { padding: "10px 14px", borderTop: "1px solid #eee", fontSize: 14 },
};