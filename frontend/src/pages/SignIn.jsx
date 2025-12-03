import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom"; 
import "../styles/SignIn.css";

function SignIn() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.role) {
      setError("Please select a role");
      setSuccess("");
      return;
    }

    setError("");
    setSuccess("");
    try {
      // Use environment variable for API URL
      const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
      
      let endpoint = "";
      let redirectRoute = "";

      if (formData.role === "team") {
        endpoint = `${API}/api/auth/teams/signin`;
        redirectRoute = "/team-dashboard";
      } else if (formData.role === "evaluator") {
        endpoint = `${API}/api/auth/evaluators/signin`;
        redirectRoute = "/evaluator-dashboard";
      } else if (formData.role === "admin") {
        endpoint = `${API}/api/auth/admin/signin`;
        redirectRoute = "/admin-dashboard";
      }

      const response = await axios.post(endpoint, {
        email: formData.email,
        password: formData.password,
      });

      // ✅ Save JWT token in localStorage
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        
        // Save user info if provided (handles all role types)
        const userData = response.data.team || response.data.admin || response.data.user;
        if (userData) {
          localStorage.setItem("user", JSON.stringify(userData));
          localStorage.setItem("userRole", formData.role);
        }
        
        setSuccess("Login successful! Redirecting...");
        setTimeout(() => navigate(redirectRoute), 1000);
      } else {
        setError("Login failed: No token received");
        setSuccess("");
      }
    } catch (err) {
      // Better error handling for network errors
      if (!err.response) {
        // Network error - server not reachable or CORS issue
        setError("Network Error: Cannot connect to server. Please check if the backend server is running on port 5000.");
      } else if (err.response.status === 401) {
        setError(err.response?.data?.message || "Invalid credentials");
      } else if (err.response.status === 400) {
        setError(err.response?.data?.message || "Invalid request");
      } else {
        setError(err.response?.data?.message || err.message || "Login failed");
      }
      setSuccess("");
      console.error("Sign in error:", err);
    }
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
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
          <select
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            required
          >
            <option value="">Select Role</option>
            <option value="team">Team</option>
            <option value="evaluator">Evaluator</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" className="submit-btn">Sign In</button>
        </form>

        <div className="extra-links">
          <Link to="/forgotpassword">Forgot Password?</Link>
          <br />
          <Link to="/register-team">Sign Up as Team</Link> | 
          <Link to="/register-evaluator">Sign Up as Evaluator</Link> | 
          <Link to="/register-admin">Sign Up as Admin</Link>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
