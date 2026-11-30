import illustration from "./assets/coding.svg.svg";
import "./Login.css";
import { useState } from "react";

function Register({ setIsLoggedIn, setIsRegistering }) {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [role,setRole] = useState("user");
const [adminCode,setAdminCode] = useState("");

  const handleRegister = async () => {

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          adminCode
        })
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setError(data?.error || "Registration failed");
        setLoading(false);
        return;
      }

      // ✅ Save JWT token
      localStorage.setItem("token", data.token);

      // ✅ Auto Login
      setIsLoggedIn(true);

    } catch (err) {
      setError("Server not responding. Check backend.");
    }

    setLoading(false);
  };

  return (
    <div className="login-container">

      {/* LEFT PANEL */}
      <div className="left-panel">
        <div className="logo-section">
          <div className="logo-icon">🎓</div>
          <div>
            <h3>SigmaGPT</h3>
            <span>CREATE YOUR ACCOUNT</span>
          </div>
        </div>

        <h2>Create Account</h2>
        <p>Start your placement preparation journey</p>

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="you@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="********"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
       <select value={role} onChange={(e)=>setRole(e.target.value)}>
  <option value="user">Student</option>
  <option value="admin">Admin</option>
</select> 

{role === "admin" && (
  <input
    type="text"
    placeholder="Enter Admin Secret Code"
    value={adminCode}
    onChange={(e)=>setAdminCode(e.target.value)}
  />
)}
        {error && (
          <p style={{ color: "red", marginTop: "8px" }}>
            {error}
          </p>
        )}

        <button
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Register"}
        </button>

        <p style={{ marginTop: "15px" }}>
          Already have an account?{" "}
          <span
            style={{ color: "blue", cursor: "pointer" }}
            onClick={() => setIsRegistering(false)}
          >
            Sign In
          </span>
        </p>
      </div>

      {/* RIGHT PANEL */}
      <div className="right-panel">
        <div className="right-content">
          <img src={illustration} alt="placement illustration" />
          <h1>JOIN SIGMAGPT</h1>
          <p>Prepare smarter. Crack placements faster.</p>
        </div>
      </div>

    </div>
  );
}

export default Register;
