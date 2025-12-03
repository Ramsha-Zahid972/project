import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { teamAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/AdminDashboard.css";

const ManageTeams = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await teamAPI.getTeams();
      setTeams(response.data.teams || []);
    } catch (error) {
      addToast("Failed to load teams", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <div className="sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/admin/dashboard" className="nav-item">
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

  const submittedTeams = teams.filter((t) => t.status === "submitted");
  const draftTeams = teams.filter((t) => t.status === "draft");

  return (
    <div className="dashboard-wrapper">
      <div className="sidebar">
        <div className="sidebar-header">EduCompete</div>
        <div style={{ padding: "0 30px 15px", fontSize: "0.9rem", color: "#666" }}>
          <div style={{ fontWeight: "600", marginBottom: "5px" }}>{user?.name}</div>
          <div style={{ fontSize: "0.8rem" }}>Admin</div>
        </div>
        <nav className="sidebar-nav">
          <Link
            to="/admin/dashboard"
            className={`nav-item ${location.pathname === "/admin/dashboard" ? "active" : ""}`}
          >
            <i className="fas fa-home"></i> Dashboard
          </Link>
          <Link
            to="/admin/teams"
            className={`nav-item ${location.pathname === "/admin/teams" ? "active" : ""}`}
          >
            <i className="fas fa-users"></i> Teams
          </Link>
          <Link
            to="/admin/evaluators"
            className={`nav-item ${location.pathname === "/admin/evaluators" ? "active" : ""}`}
          >
            <i className="fas fa-user-check"></i> Evaluators
          </Link>
          <Link
            to="/leaderboard"
            className={`nav-item ${location.pathname === "/leaderboard" ? "active" : ""}`}
          >
            <i className="fas fa-trophy"></i> Leaderboard
          </Link>
          <Link
            to="/chat"
            className={`nav-item ${location.pathname === "/chat" ? "active" : ""}`}
          >
            <i className="fas fa-comments"></i> Chat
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
        <h2 className="page-title">Manage Teams</h2>

        {/* Stats */}
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3>Total Teams</h3>
            <p>{teams.length}</p>
          </div>
          <div className="dashboard-card">
            <h3>Submitted</h3>
            <p>{submittedTeams.length}</p>
          </div>
          <div className="dashboard-card">
            <h3>Draft</h3>
            <p>{draftTeams.length}</p>
          </div>
        </div>

        {/* Teams List */}
        <div className="overview-section">
          <h3 className="section-title">All Teams</h3>
          {teams.length === 0 ? (
            <div className="profile-card">
              <p>No teams found</p>
            </div>
          ) : (
            <div className="dashboard-table">
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Team Name</th>
                    <th>Team Lead</th>
                    <th>Members</th>
                    <th>Status</th>
                    <th>Evaluators</th>
                    <th>Score</th>
                    <th>Video</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((team) => (
                    <tr key={team._id}>
                      <td>{team.teamName}</td>
                      <td>{team.teamLead?.name || "N/A"}</td>
                      <td>{(team.members?.length || 0) + 1} / 5</td>
                      <td>
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: "12px",
                            fontSize: "12px",
                            fontWeight: "600",
                            background:
                              team.status === "submitted" ? "#d1fae5" : "#fef3c7",
                            color: team.status === "submitted" ? "#065f46" : "#92400e",
                          }}
                        >
                          {team.status}
                        </span>
                      </td>
                      <td>{team.assignedEvaluators?.length || 0} / 3</td>
                      <td>{team.averageScore ? team.averageScore.toFixed(1) : "N/A"}</td>
                      <td>
                        {team.videoLink ? (
                          <a
                            href={team.videoLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#2563eb" }}
                          >
                            <i className="fas fa-video"></i>
                          </a>
                        ) : (
                          <span style={{ color: "#999" }}>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageTeams;
