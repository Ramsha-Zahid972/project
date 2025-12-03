import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { teamAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/TeamDashboard.css";

const CreateTeam = () => {
  const { user, logout } = useAuth();
  const [formData, setFormData] = useState({ teamName: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const location = useLocation();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await teamAPI.createTeam(formData);
      addToast("Team created successfully!", "success");
      navigate("/dashboard");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to create team";
      setError(message);
      addToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="team-page-layout">
      <div className="team-sidebar">
        <div className="sidebar-header">EduCompete</div>
        <nav className="sidebar-nav">
          <Link
            to="/dashboard"
            className={`nav-item ${location.pathname === "/dashboard" ? "active" : ""}`}
          >
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </nav>
      </div>

      <div className="dashboard-content">
        <h2 className="page-title">Create Your Team</h2>
        {error && (
          <div style={{ padding: "12px", borderRadius: "8px", marginBottom: "18px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #f87171" }}>
            {error}
          </div>
        )}

        <div className="video-form">
          <form onSubmit={handleSubmit}>
            <div>
              <label>Team Name</label>
              <input
                type="text"
                name="teamName"
                placeholder="Enter team name"
                value={formData.teamName}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: "flex", gap: "15px", marginTop: "20px" }}>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                style={{
                  flex: 1,
                  padding: "12px",
                  background: "#e5e7eb",
                  color: "#374151",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Cancel
              </button>
              <button type="submit" className="submit-btn" disabled={loading} style={{ flex: 1 }}>
                {loading ? "Creating..." : "Create Team"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTeam;
