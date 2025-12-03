import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import "../../styles/RegisterTeam.css";

const Register = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const roleParam = searchParams.get("role");

  // Extract role from URL path if not in query params
  const getRoleFromPath = (pathname) => {
    if (pathname.includes("register-team")) return "TEAM_LEAD";
    if (pathname.includes("register-evaluator")) return "EVALUATOR";
    if (pathname.includes("register-admin")) return "ADMIN";
    return "";
  };

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "",
    // Evaluator-specific fields
    address: "",
    qualification: "",
    experience: "",
    // Admin-specific
    secretKey: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // Set role from URL parameter or path
    const role = roleParam || getRoleFromPath(location.pathname);
    if (role) {
      setFormData((prev) => ({ ...prev, role }));
    }
  }, [roleParam, location.pathname]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!formData.role) {
      setError("Please select a user type");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    // Evaluator validation
    if (formData.role === "EVALUATOR") {
      if (!formData.address || !formData.qualification || !formData.experience) {
        setError("Please fill all evaluator fields");
        return;
      }
    }

    // Admin validation
    if (formData.role === "ADMIN") {
      if (!formData.secretKey) {
        setError("Admin secret key is required");
        return;
      }
    }

    setLoading(true);

    // Prepare data for API
    const submitData = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      role: formData.role,
    };

    if (formData.role === "EVALUATOR") {
      submitData.address = formData.address;
      submitData.qualification = formData.qualification;
      submitData.experience = formData.experience;
    }

    if (formData.role === "ADMIN") {
      submitData.secretKey = formData.secretKey;
    }

    const result = await register(submitData);

    if (result.success) {
      setSuccess("Registration successful! Redirecting...");
      // Redirect based on role
      const role = result.user.role;
      if (role === "TEAM_LEAD" || role === "TEAM_MEMBER") {
        setTimeout(() => navigate("/dashboard"), 1000);
      } else if (role === "EVALUATOR") {
        setTimeout(() => navigate("/evaluator/dashboard"), 1000);
      } else if (role === "ADMIN") {
        setTimeout(() => navigate("/admin/dashboard"), 1000);
      } else {
        setTimeout(() => navigate("/"), 1000);
      }
    } else {
      setError(result.error || "Registration failed");
    }

    setLoading(false);
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="brand-name">EduCompete</div>
        <h2>Create Your Account</h2>
        {error && <div className="error" style={{ padding: "12px", borderRadius: "8px", marginBottom: "18px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #f87171" }}>{error}</div>}
        {success && <div className="success" style={{ padding: "12px", borderRadius: "8px", marginBottom: "18px", background: "#d1fae5", color: "#065f46", border: "1px solid #34d399" }}>{success}</div>}

        <form className="register-form" onSubmit={handleSubmit}>
          <div>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Phone (Optional)</label>
            <input
              type="tel"
              name="phone"
              placeholder="1234567890"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>User Type</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              style={{
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "1rem",
                width: "100%",
                background: "#f9f9f9",
              }}
            >
              <option value="">Select user type</option>
              <option value="TEAM_LEAD">Team Lead</option>
              <option value="TEAM_MEMBER">Team Member</option>
              <option value="EVALUATOR">Evaluator</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          {formData.role === "EVALUATOR" && (
            <>
              <div>
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  placeholder="123 Main St, City"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label>Qualification</label>
                <input
                  type="text"
                  name="qualification"
                  placeholder="PhD in Education"
                  value={formData.qualification}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label>Experience</label>
                <input
                  type="text"
                  name="experience"
                  placeholder="10 years"
                  value={formData.experience}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}

          {formData.role === "ADMIN" && (
            <div>
              <label>Admin Secret Key</label>
              <input
                type="password"
                name="secretKey"
                placeholder="Enter admin secret key"
                value={formData.secretKey}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div>
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="signin-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
