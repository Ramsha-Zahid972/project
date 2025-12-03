import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { teamAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import "../../styles/TeamDashboard.css";

const TeamProfile = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      const response = await teamAPI.getTeams();
      const teams = response.data.teams || [];
      if (teams.length > 0) {
        const userTeam = teams.find(
          (t) =>
            t.teamLead?._id === user?._id ||
            t.members?.some((m) => m._id === user?._id)
        ) || teams[0];
        setTeam(userTeam);
      }
    } catch (error) {
      addToast("Failed to load team", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="team-page-layout">
        <div className="team-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/dashboard" className="nav-item">
              <i className="fas fa-home"></i> Dashboard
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
            <i className="fas fa-home"></i> Dashboard
          </Link>
          <Link
            to="/team"
            className={`nav-item ${location.pathname === "/team" ? "active" : ""}`}
          >
            <i className="fas fa-users"></i> Team Profile
          </Link>
          {user?.role === "TEAM_LEAD" && (
            <>
              <Link
                to="/team/update"
                className={`nav-item ${location.pathname === "/team/update" ? "active" : ""}`}
              >
                <i className="fas fa-edit"></i> Edit Team
              </Link>
              <Link
                to="/team/members"
                className={`nav-item ${location.pathname === "/team/members" ? "active" : ""}`}
              >
                <i className="fas fa-user-plus"></i> Manage Members
              </Link>
            </>
          )}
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "30px" }}>
          <h2 className="page-title" style={{ margin: 0 }}>{team.teamName}</h2>
          {user?.role === "TEAM_LEAD" && (
            <Link
              to="/team/update"
              className="submit-btn"
              style={{ textDecoration: "none", display: "inline-block", padding: "10px 20px" }}
            >
              Edit Team
            </Link>
          )}
        </div>

        {/* Team Info */}
        <div className="overview-section">
          <h3 className="section-title">Team Information</h3>
          <div className="profile-card">
            <p>
              <strong>Status:</strong> <span style={{ textTransform: "capitalize" }}>{team.status}</span>
            </p>
            {team.topic && (
              <p>
                <strong>Topic:</strong> {team.topic}
              </p>
            )}
            {team.learningOutcomes && (
              <p>
                <strong>Learning Outcomes:</strong> {team.learningOutcomes}
              </p>
            )}
            {team.description && (
              <p>
                <strong>Description:</strong> {team.description}
              </p>
            )}
            {team.videoLink && (
              <p>
                <strong>Video Link:</strong>{" "}
                <a href={team.videoLink} target="_blank" rel="noopener noreferrer">
                  {team.videoLink}
                </a>
              </p>
            )}
          </div>
        </div>

        {/* Team Members */}
        <div className="overview-section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 className="section-title" style={{ margin: 0 }}>Team Members</h3>
            {user?.role === "TEAM_LEAD" && team.members?.length < 4 && (
              <Link
                to="/team/members"
                className="submit-btn"
                style={{
                  textDecoration: "none",
                  display: "inline-block",
                  padding: "10px 20px",
                  background: "#14b8a6",
                }}
              >
                Add Member
              </Link>
            )}
          </div>
          <div className="profile-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
                padding: "15px",
                background: "#eff6ff",
                borderRadius: "8px",
                marginBottom: "10px",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: "#2563eb",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <i className="fas fa-users"></i>
              </div>
              <div>
                <p style={{ fontWeight: "600", margin: 0 }}>Team Lead</p>
                <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
                  {team.teamLead?.name || "N/A"}
                </p>
              </div>
            </div>
            {team.members?.map((member, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                  padding: "15px",
                  background: "#f9fafb",
                  borderRadius: "8px",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "#e5e7eb",
                    color: "#374151",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <i className="fas fa-user"></i>
                </div>
                <div>
                  <p style={{ fontWeight: "600", margin: 0 }}>{member.name || "Member"}</p>
                  <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
                    {member.email || ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Evaluators */}
        {team.assignedEvaluators && team.assignedEvaluators.length > 0 && (
          <div className="overview-section">
            <h3 className="section-title">Assigned Evaluators</h3>
            <div className="profile-card">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px" }}>
                {team.assignedEvaluators.map((evaluator, index) => (
                  <div
                    key={index}
                    style={{
                      padding: "15px",
                      background: "#f9fafb",
                      borderRadius: "8px",
                    }}
                  >
                    <p style={{ fontWeight: "600", margin: 0 }}>{evaluator.name || "Evaluator"}</p>
                    <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
                      {evaluator.email || ""}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamProfile;
