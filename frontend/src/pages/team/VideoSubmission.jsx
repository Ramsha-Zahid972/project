import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { teamAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/VideoSubmission.css";
import "../../styles/TeamDashboard.css";

const VideoSubmission = () => {
  const { user, logout } = useAuth();
  const [formData, setFormData] = useState({
    videoLink: "",
    topic: "",
    learningOutcomes: "",
    description: "",
  });
  const [team, setTeam] = useState(null);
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
        const userTeam = teams[0];
        setTeam(userTeam);
        setFormData({
          videoLink: userTeam.videoLink || "",
          topic: userTeam.topic || "",
          learningOutcomes: userTeam.learningOutcomes || "",
          description: userTeam.description || "",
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
      if (!team) {
        addToast("Team not found", "error");
        return;
      }

      await teamAPI.submitTeam(team._id, formData);
      addToast("Video submitted successfully!", "success");
      navigate("/dashboard");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to submit video";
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
            <Link to="/dashboard" className="nav-item">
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

  if (!team) {
    return (
      <div className="team-page-layout">
        <div className="team-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/dashboard" className="nav-item">
              <i className="fas fa-arrow-left"></i> Back
            </Link>
          </nav>
        </div>
        <div className="dashboard-content">
          <div className="text-center py-12">
            <p style={{ color: "#666" }}>No team found</p>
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
            to="/dashboard"
            className={`nav-item ${location.pathname === "/dashboard" ? "active" : ""}`}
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
        <h2 className="page-title">
          {team.status === "submitted" ? "Update Video Submission" : "Submit Video"}
        </h2>
        {error && (
          <div style={{ padding: "12px", borderRadius: "8px", marginBottom: "18px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #f87171" }}>
            {error}
          </div>
        )}

        <div className="video-form">
          <form onSubmit={handleSubmit}>
            <div>
              <label>
                Video Link <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="url"
                name="videoLink"
                placeholder="https://youtube.com/watch?v=..."
                value={formData.videoLink}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>
                Topic <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="text"
                name="topic"
                placeholder="Project topic"
                value={formData.topic}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>
                Learning Outcomes <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <textarea
                name="learningOutcomes"
                rows={4}
                placeholder="What did you learn from this project?"
                value={formData.learningOutcomes}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>
                Description <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <textarea
                name="description"
                rows={6}
                placeholder="Describe your project in detail..."
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div
              style={{
                background: "#fef3c7",
                border: "1px solid #fbbf24",
                borderRadius: "8px",
                padding: "15px",
                marginBottom: "20px",
              }}
            >
              <p style={{ fontSize: "14px", color: "#92400e", margin: 0 }}>
                <strong>Note:</strong> Once submitted, your video will be evaluated by assigned
                evaluators. Make sure all information is correct before submitting.
              </p>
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
                {loading
                  ? "Submitting..."
                  : team.status === "submitted"
                  ? "Update Submission"
                  : "Submit Video"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VideoSubmission;
