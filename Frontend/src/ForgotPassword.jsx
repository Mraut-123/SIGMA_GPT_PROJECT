import { useState } from "react";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

const handleSubmit = async () => {
  if (!email) {
    setError("Please enter your email");
    return;
  }

  try {
    setLoading(true);
    setError("");

    const res = await fetch(
      "http://localhost:8080/api/auth/forgot-password",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      }
    );

    // read response safely
    const data = await res.text();
   // const data = text ? JSON.parse(text) : {};

    console.log("SERVER RESPONSE:", data);

    if (!res.ok) {
      throw new Error(data.message || "Server error");
    }

    setSuccess(true);
  } catch (err) {
    console.log(err);
    setError("Something went wrong. Try again.");
  } finally {
    setLoading(false);
  }
};


  // ✅ SUCCESS SCREEN
  if (success) {
    return (
      <div className="forgot-container">
        <div className="forgot-card">
          <h2>✅ Check your email</h2>
          <p>
            If an account exists with this email, a password reset link has been sent.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <h2>Forgot Password</h2>

        <p style={{ color: "#666" }}>
          Enter your email to receive a password reset link.
        </p>

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="forgot-input"
        />

        {error && <p className="error-text">{error}</p>}

        {/* ✅ BUTTON CENTER FIX */}
        <div className="button-wrapper">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="reset-btn"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;