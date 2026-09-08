import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const BASE = "http://localhost:8181/api";

function authHeaders() {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "ADMIN";

  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${BASE}/dashboard/stats`, { headers: authHeaders() });
        if (!res.ok) throw new Error("Failed to load dashboard stats");
        setStats(await res.json());
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={styles.wrapper}>
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Rack Management</h2>
        <nav style={styles.nav}>
          <Link style={styles.navLink} to="/dashboard">Overview</Link>
          <Link style={styles.navLink} to="/search">Search</Link>
          <Link style={styles.navLink} to="/rack-map">Rack Map</Link>
          <Link style={styles.navLink} to="/categories">Categories</Link>
          <Link style={styles.navLink} to="/products">Products</Link>
          <Link style={styles.navLink} to="/stock-movements">Stock Movements</Link>
          {isAdmin && (
            <>
              <Link style={styles.navLink} to="/rack-hierarchy">Rack Hierarchy</Link>
              <Link style={styles.navLink} to="/users">Users</Link>
              <Link style={styles.navLink} to="/reports">Reports</Link>
            </>
          )}
        </nav>
        <button style={styles.logoutBtn} onClick={handleLogout}>Log out</button>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <h1 style={styles.heading}>Inventory Dashboard</h1>
          <span style={styles.roleBadge}>{user.role}</span>
        </header>

        {error && <div style={styles.error}>{error}</div>}

        {stats && (
          <div style={styles.statGrid}>
            <div style={{ ...styles.statCard, background: "#2563eb" }}>
              <div style={styles.statValue}>{stats.totalParts}</div>
              <div style={styles.statLabel}>Parts</div>
            </div>
            <div style={{ ...styles.statCard, background: "#0891b2" }}>
              <div style={styles.statValue}>{stats.totalRacks}</div>
              <div style={styles.statLabel}>Racks</div>
            </div>
            <div style={{ ...styles.statCard, background: "#d97706" }}>
              <div style={styles.statValue}>{stats.lowStockCount}</div>
              <div style={styles.statLabel}>Low Stock</div>
            </div>
            <div style={{ ...styles.statCard, background: "#dc2626" }}>
              <div style={styles.statValue}>{stats.emptyBinsCount}</div>
              <div style={styles.statLabel}>Empty Bins</div>
            </div>
          </div>
        )}

        <Link to="/search" style={styles.searchLink}>
          🔍 Search part number / name / vehicle
        </Link>
      </main>
    </div>
  );
}

const styles = {
  wrapper: { display: "flex", minHeight: "100vh", background: "#f4f5f7" },
  sidebar: { width: 220, background: "#111827", color: "#fff", display: "flex", flexDirection: "column", padding: "24px 16px" },
  logo: { fontSize: 18, fontWeight: 700, marginBottom: 32 },
  nav: { display: "flex", flexDirection: "column", gap: 4, flex: 1 },
  navLink: { color: "#d1d5db", textDecoration: "none", padding: "10px 12px", borderRadius: 8, fontSize: 14 },
  logoutBtn: { marginTop: "auto", padding: "10px 0", background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  main: { flex: 1, padding: "32px 40px" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 },
  heading: { fontSize: 22, fontWeight: 600, margin: 0 },
  roleBadge: { background: "#e0e7ff", color: "#3730a3", padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 600 },
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16 },
  statGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 },
  statCard: { borderRadius: 12, padding: "20px 16px", color: "#fff" },
  statValue: { fontSize: 30, fontWeight: 700 },
  statLabel: { fontSize: 13, opacity: 0.9, marginTop: 4 },
  searchLink: { display: "block", padding: "14px 16px", background: "#fff", borderRadius: 10, color: "#374151", textDecoration: "none", fontSize: 14, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
};