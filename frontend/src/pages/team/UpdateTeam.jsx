import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { teamAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/TeamDashboard.css";

const UpdateTeam = () => {
  const { user, logout } = useAuth();
  const [formData, setFormData] = useState({
    teamName: "",
    videoLink: "",
    topic: "",
    learningOutcomes: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      const response = await teamAPI.getTeams();
      const teams = response.data.teams || [];
      if (teams.length > 0) {
        const team = teams[0];
        setFormData({
          teamName: team.teamName || "",
          videoLink: team.videoLink || "",
          topic: team.topic || "",
          learningOutcomes: team.learningOutcomes || "",
          description: team.description || "",
        });
      }
    } catch (error) {
      addToast("Failed to load team data", "error");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await teamAPI.getTeams();
      const teams = response.data.teams || [];
      if (teams.length > 0) {
        await teamAPI.updateTeam(teams[0]._id, formData);
        addToast("Team updated successfully!", "success");
        navigate("/team");
      }
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update team";
      setError(message);
      addToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="team-page-layout">
        <div className="team-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/team" className="nav-item">
              <i className="fas fa-arrow-left"></i> Back
            </Link>
          </nav>
        </div>
        <div className="dashboard-content">
          <div style={{ textAlign: "center", padding: "40px" }}>
            <div className="spinner" style={{ margin: "0 auto" }}></div>
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="team-page-layout">
      <div className="team-sidebar">
        <div className="sidebar-header">EduCompete</div>
        <div style={{ padding: "0 30px 15px", fontSize: "0.9rem", color: "#666" }}>
          <div style={{ fontWeight: "600", marginBottom: "5px" }}>{user?.name}</div>
          <div style={{ fontSize: "0.8rem", textTransform: "capitalize" }}>{user?.role?.replace("_", " ")}</div>
        </div>
        <nav className="sidebar-nav">
          <Link
            to="/team"
            className={`nav-item ${location.pathname === "/team" ? "active" : ""}`}
          >
            <i className="fas fa-arrow-left"></i> Back
          </Link>
          <div className="logout-link">
            <button
              onClick={() => { logout(); navigate("/"); }}
              className="nav-item"
              style={{
                background: "none",
                border: "none",
                width: "100%",
                textAlign: "left",
                cursor: "pointer",
                color: "#ef4444",
              }}
            >
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          </div>
        </nav>
      </div>

      <div className="dashboard-content">
        <h2 className="page-title">Update Team Information</h2>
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
                value={formData.teamName}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Video Link</label>
              <input
                type="url"
                name="videoLink"
                placeholder="https://youtube.com/watch?v=..."
                value={formData.videoLink}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Topic</label>
              <input
                type="text"
                name="topic"
                placeholder="Project topic"
                value={formData.topic}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Learning Outcomes</label>
              <textarea
                name="learningOutcomes"
                rows={4}
                placeholder="What did you learn?"
                value={formData.learningOutcomes}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Description</label>
              <textarea
                name="description"
                rows={4}
                placeholder="Project description"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: "flex", gap: "15px", marginTop: "20px" }}>
              <button
                type="button"
                onClick={() => navigate("/team")}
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
                {loading ? "Updating..." : "Update Team"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UpdateTeam;
