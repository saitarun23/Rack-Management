import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signup } from "../api/authApi";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "", fullName: "", role: "INVENTORY_STAFF" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.username || !form.password || !form.fullName) {
      setError("All fields are required");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const data = await signup(form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify({
        userId: data.userId,
        username: data.username,
        fullName: data.fullName,
        role: data.role,
      }));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <form style={styles.card} onSubmit={handleSubmit}>
        <h2 style={styles.title}>Create account</h2>
        {error && <div style={styles.error}>{error}</div>}

        <label style={styles.label}>Full name</label>
        <input style={styles.input} name="fullName" value={form.fullName} onChange={handleChange} />

        <label style={styles.label}>Username</label>
        <input style={styles.input} name="username" value={form.username} onChange={handleChange} autoComplete="username" />

        <label style={styles.label}>Password</label>
        <input style={styles.input} type="password" name="password" value={form.password} onChange={handleChange} autoComplete="new-password" />

        <label style={styles.label}>Role</label>
        <select style={styles.input} name="role" value={form.role} onChange={handleChange}>
          <option value="INVENTORY_STAFF">Inventory staff</option>
          <option value="ADMIN">Admin</option>
        </select>

        <button style={styles.button} type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Sign up"}
        </button>

        <p style={styles.footerText}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  wrapper: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#f4f5f7" },
  card: { width: 360, padding: 32, background: "#fff", borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.08)" },
  title: { marginBottom: 20, fontSize: 22, fontWeight: 600 },
  label: { display: "block", fontSize: 13, fontWeight: 500, marginBottom: 6, marginTop: 14, color: "#333" },
  input: { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14, boxSizing: "border-box" },
  button: { width: "100%", marginTop: 24, padding: "10px 0", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer" },
  error: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, fontSize: 13, marginBottom: 8 },
  footerText: { marginTop: 16, fontSize: 13, textAlign: "center", color: "#555" },
};