import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import "../../styles/SignIn.css";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const result = await login(formData.email, formData.password);

    if (result.success) {
      setSuccess("Login successful! Redirecting...");
      // Redirect based on role
      const role = result.user.role;
      if (role === "TEAM_LEAD" || role === "TEAM_MEMBER") {
        setTimeout(() => navigate("/dashboard"), 500);
      } else if (role === "EVALUATOR") {
        setTimeout(() => navigate("/evaluator/dashboard"), 500);
      } else if (role === "ADMIN") {
        setTimeout(() => navigate("/admin/dashboard"), 500);
      } else {
        setTimeout(() => navigate("/"), 500);
      }
    } else {
      setError(result.error || "Login failed");
    }

    setLoading(false);
  };

  return (
    <div className="signin-page">
      <div className="signin-container">
        <h2>Sign In</h2>
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <form className="signin-form" onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="extra-links">
          <Link to="/forgot-password">Forgot Password?</Link>
          <br />
          <Link to="/register-team">Sign Up as Team</Link> |{" "}
          <Link to="/register-evaluator">Sign Up as Evaluator</Link> |{" "}
          <Link to="/register-admin">Sign Up as Admin</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
