import { useState } from "react";
import { Link } from "react-router-dom";
import { authAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import "../../styles/ForgotPassword.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await authAPI.forgotPassword(email);
      setSent(true);
      addToast("Password reset link sent to your email", "success");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to send reset link";
      setError(message);
      addToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="forgot-container">
        <div className="forgot-box">
          <div className="forgot-title" style={{ color: "#fff", marginBottom: "20px" }}>
            ✓ Check your email
          </div>
          <p style={{ color: "#fff", marginBottom: "20px" }}>
            We've sent a password reset link to <strong>{email}</strong>
          </p>
          <Link to="/login" className="back-to-login" style={{ color: "#fff" }}>
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="forgot-container">
      <div className="forgot-box">
        <h2 className="forgot-title">Forgot Password?</h2>
        <p className="forgot-subtitle">
          Enter your email address and we'll send you a link to reset your password.
        </p>
        {error && (
          <div style={{ padding: "12px", borderRadius: "8px", marginBottom: "18px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #f87171" }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <label>Email address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
        <div className="back-to-login">
          <Link to="/login">Back to login</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
