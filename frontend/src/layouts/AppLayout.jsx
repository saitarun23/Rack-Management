import { useNavigate, Link, Outlet } from "react-router-dom";

export default function AppLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "ADMIN";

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
          <Link style={styles.navLink} to="/dashboard">Dashboard</Link>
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
        <Outlet />
      </main>
    </div>
  );
}

const styles = {
  wrapper: { display: "flex", minHeight: "100vh", background: "#f4f5f7" },
  sidebar: { width: 220, background: "#111827", color: "#fff", display: "flex", flexDirection: "column", padding: "24px 16px", position: "sticky", top: 0, height: "100vh" },
  logo: { fontSize: 18, fontWeight: 700, marginBottom: 32 },
  nav: { display: "flex", flexDirection: "column", gap: 4, flex: 1 },
  navLink: { color: "#d1d5db", textDecoration: "none", padding: "10px 12px", borderRadius: 8, fontSize: 14 },
  logoutBtn: { marginTop: "auto", padding: "10px 0", background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  main: { flex: 1 },
};