import { useEffect, useState } from "react";

const BASE = "http://localhost:8181/api";

function authHeaders() {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
}

async function apiFetch(url) {
  const res = await fetch(url, { headers: authHeaders() });
  if (!res.ok) throw new Error("Failed to load");
  return res.json();
}

export default function RackMap() {
  const [warehouses, setWarehouses] = useState([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [racks, setRacks] = useState([]);
  const [selectedRack, setSelectedRack] = useState(null);
  const [selectedBin, setSelectedBin] = useState(null);
  const [binContents, setBinContents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const wh = await apiFetch(`${BASE}/warehouses`);
        setWarehouses(wh);
        if (wh.length > 0) setWarehouseId(wh[0].id);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  useEffect(() => {
    if (!warehouseId) return;
    (async () => {
      try {
        setRacks(await apiFetch(`${BASE}/rack-map/${warehouseId}`));
        setSelectedRack(null);
        setSelectedBin(null);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [warehouseId]);

  const binFillColor = (bin) => {
    if (bin.productCount === 0) return "#f3f4f6"; // empty
    if (bin.capacity && bin.totalQuantity >= bin.capacity) return "#fee2e2"; // full/over
    return "#dcfce7"; // occupied
  };

  const handleBinClick = async (bin) => {
    setSelectedBin(bin);
    try {
      setBinContents(await apiFetch(`${BASE}/rack-map/bins/${bin.id}/contents`));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <h1 style={styles.heading}>Rack Map</h1>
        <select style={styles.input} value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
          {warehouses.map((w) => <option key={w.id} value={w.id}>{w.warehouseName}</option>)}
        </select>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {!selectedRack && (
        <div style={styles.rackGrid}>
          {racks.map((r) => (
            <div key={r.id} style={styles.rackCard} onClick={() => setSelectedRack(r)}>
              <div style={styles.rackCode}>{r.rackCode}</div>
              <div style={styles.rackZone}>{r.zoneName}</div>
              <div style={styles.rackMeta}>{r.shelves.length} shelves</div>
            </div>
          ))}
          {racks.length === 0 && <p style={{ color: "#6b7280" }}>No racks in this warehouse yet.</p>}
        </div>
      )}

      {selectedRack && (
        <div>
          <button style={styles.backBtn} onClick={() => { setSelectedRack(null); setSelectedBin(null); }}>
            ← Back to rack floor
          </button>

          <h2 style={styles.rackTitle}>{selectedRack.rackCode} — {selectedRack.zoneName}</h2>

          <div style={styles.shelvesWrap}>
            {selectedRack.shelves.map((shelf) => (
              <div key={shelf.id} style={styles.shelfBlock}>
                <div style={styles.shelfLabel}>{shelf.shelfCode}</div>
                <div style={styles.binsRow}>
                  {shelf.bins.map((bin) => (
                    <div
                      key={bin.id}
                      style={{ ...styles.binCell, background: binFillColor(bin) }}
                      onClick={() => handleBinClick(bin)}
                    >
                      <div style={styles.binCode}>{bin.binCode}</div>
                      <div style={styles.binQty}>{bin.totalQuantity}</div>
                    </div>
                  ))}
                  {shelf.bins.length === 0 && <span style={{ color: "#9ca3af", fontSize: 13 }}>No bins</span>}
                </div>
              </div>
            ))}
          </div>

          {selectedBin && (
            <div style={styles.binDetail}>
              <h3 style={styles.binDetailTitle}>
                {selectedRack.rackCode} → {selectedBin.binCode}
              </h3>
              {binContents.length === 0 && <p style={{ color: "#6b7280", fontSize: 13 }}>Empty bin.</p>}
              {binContents.map((c) => (
                <div key={c.productId} style={styles.binContentRow}>
                  {c.productName} ({c.partNumber}): <strong>{c.quantity}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: { padding: "32px 40px" },
  headerRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  heading: { fontSize: 22, fontWeight: 600, margin: 0 },
  input: { padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14 },
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  rackGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 16 },
  rackCard: { background: "#fff", borderRadius: 12, padding: 20, textAlign: "center", cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  rackCode: { fontSize: 18, fontWeight: 700 },
  rackZone: { fontSize: 13, color: "#6b7280", marginTop: 4 },
  rackMeta: { fontSize: 12, color: "#9ca3af", marginTop: 8 },
  backBtn: { background: "none", border: "none", color: "#2563eb", fontSize: 14, cursor: "pointer", marginBottom: 16, padding: 0 },
  rackTitle: { fontSize: 18, fontWeight: 600, marginBottom: 20 },
  shelvesWrap: { display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 },
  shelfBlock: { background: "#fff", borderRadius: 12, padding: 16, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  shelfLabel: { fontSize: 13, fontWeight: 600, color: "#6b7280", marginBottom: 10 },
  binsRow: { display: "flex", gap: 10, flexWrap: "wrap" },
  binCell: { border: "1px solid #e5e7eb", borderRadius: 8, padding: "10px 14px", cursor: "pointer", minWidth: 70, textAlign: "center" },
  binCode: { fontSize: 13, fontWeight: 600 },
  binQty: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  binDetail: { background: "#fff", borderRadius: 12, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  binDetailTitle: { fontSize: 15, fontWeight: 600, marginBottom: 12 },
  binContentRow: { fontSize: 14, padding: "4px 0" },
};