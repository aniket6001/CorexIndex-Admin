import axios from "axios";
import { useState, type FocusEvent } from "react";

const Login: React.FC = () => {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);

  const login = async (): Promise<void> => {
    try {
      setLoading(true); // ✅ FIX 1
      setError("");

      const res = await axios.post<{ token: string }>(
        "http://192.168.0.150:2500/api/dashboard/login",
        { username, password }
      );

      localStorage.setItem("token", res.data.token);
      setSuccess(true);

      setTimeout(() => {
        window.location.href = "/Dashboard";
      }, 900);
    } catch (err) {
      setError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div
        style={{
          ...styles.card,
          ...(success ? styles.successCard : {}),
        }}
      >
        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Login to your dashboard</p>

        {error && <p style={styles.error}>{error}</p>}

        <input
          id="username"                 // ✅ FIX 2
          name="username"               // ✅ FIX 2
          autoComplete="username"       // ✅ FIX 3
          style={styles.input}
          placeholder="Username"
          onFocus={focusOn}
          onBlur={focusOff}
          onChange={(e) => setUsername(e.target.value)}
          disabled={loading}
        />

        <input
          id="password"                 // ✅ FIX 2
          name="password"               // ✅ FIX 2
          type="password"
          autoComplete="current-password" // ✅ FIX 3
          style={styles.input}
          placeholder="Password"
          onFocus={focusOn}
          onBlur={focusOff}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />

        <button
          style={styles.button}
          onClick={login}
          disabled={loading}
        >
          {success ? "Success ✔" : loading ? "Logging in..." : "Login"}
        </button>
      </div>
    </div>
  );
};

/* ================= INPUT FOCUS EFFECT ================= */

const focusOn = (e: FocusEvent<HTMLInputElement>): void => {
  e.target.style.border = "1px solid #38bdf8";
  e.target.style.boxShadow = "0 0 16px rgba(56,189,248,0.8)";
  e.target.style.transform = "scale(1.03)";
};

const focusOff = (e: FocusEvent<HTMLInputElement>): void => {
  e.target.style.border = "1px solid rgba(56,189,248,0.35)";
  e.target.style.boxShadow = "none";
  e.target.style.transform = "scale(1)";
};

/* ================= GLASSMORPHISM STYLES ================= */

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "radial-gradient(circle at top,#0ea5e955,#020617 45%,#020617)",
    padding: 20,
  },

  card: {
    width: "100%",
    maxWidth: 380,
    padding: 30,
    borderRadius: 20,
    textAlign: "center",
    background: "rgba(2, 6, 23, 0.55)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    border: "1px solid rgba(56,189,248,0.35)",
    boxShadow:
      "0 25px 60px rgba(56,189,248,0.35), inset 0 0 20px rgba(56,189,248,0.2)",
    transition: "all 0.4s ease",
  },

  successCard: {
    background: "rgba(2, 6, 23, 0.65)",
    boxShadow:
      "0 0 45px rgba(34,197,94,0.9), inset 0 0 25px rgba(34,197,94,0.45)",
    border: "1px solid rgba(34,197,94,0.9)",
    transform: "scale(1.05)",
  },

  title: {
    color: "#38bdf8",
    marginBottom: 6,
    fontSize: 26,
    textShadow: "0 0 12px rgba(56,189,248,0.6)",
  },

  subtitle: {
    color: "#94a3b8",
    marginBottom: 25,
    fontSize: 14,
  },

  input: {
    width: "100%",
    padding: "12px 14px",
    marginBottom: 14,
    borderRadius: 12,
    background: "rgba(2, 6, 23, 0.6)",
    backdropFilter: "blur(8px)",
    border: "1px solid rgba(56,189,248,0.35)",
    color: "#e5e7eb",
    outline: "none",
    fontSize: 14,
    transition: "all 0.25s ease",
  },

  button: {
    width: "100%",
    padding: 12,
    marginTop: 10,
    borderRadius: 14,
    border: "none",
    background: "linear-gradient(135deg,#38bdf8,#0ea5e9)",
    color: "#020617",
    fontWeight: "bold",
    fontSize: 15,
    cursor: "pointer",
    boxShadow: "0 0 30px rgba(56,189,248,0.7)",
  },

  error: {
    color: "#ef4444",
    marginBottom: 10,
    fontSize: 13,
  },
};

export default Login;