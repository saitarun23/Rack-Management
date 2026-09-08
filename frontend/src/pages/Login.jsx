import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api/authApi";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.username || !form.password) {
      setError("Username and password are required");
      return;
    }

    setLoading(true);
    try {
      const data = await login(form);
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
        <h2 style={styles.title}>Sign in</h2>
        {error && <div style={styles.error}>{error}</div>}

        <label style={styles.label}>Username</label>
        <input style={styles.input} name="username" value={form.username} onChange={handleChange} autoComplete="username" />

        <label style={styles.label}>Password</label>
        <input style={styles.input} type="password" name="password" value={form.password} onChange={handleChange} autoComplete="current-password" />

        <button style={styles.button} type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        {/* <p style={styles.footerText}>
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p> */}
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