import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { teamAPI, evaluationAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import "../../styles/TeamDashboard.css";

const TeamDashboard = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    membersCount: 0,
    evaluatorsAssigned: 0,
    averageScore: 0,
    status: "draft",
  });

  useEffect(() => {
    if (user) {
      fetchTeamData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      const response = await teamAPI.getTeams();
      const teams = response.data.teams || [];

      if (teams.length > 0) {
        const userTeam = teams.find(
          (t) =>
            t.teamLead?._id === user?._id ||
            t.members?.some((m) => m._id === user?._id)
        ) || teams[0];

        setTeam(userTeam);
        setStats({
          membersCount: (userTeam.members?.length || 0) + 1,
          evaluatorsAssigned: userTeam.assignedEvaluators?.length || 0,
          averageScore: userTeam.averageScore || 0,
          status: userTeam.status || "draft",
        });

        if (userTeam.status === "submitted" && userTeam._id) {
          try {
            const evalResponse = await evaluationAPI.getTeamEvaluations(userTeam._id);
            setEvaluations(evalResponse.data.evaluations || []);
          } catch (error) {
            console.error("Error fetching evaluations:", error);
          }
        }
      } else {
        setTeam(null);
      }
    } catch (error) {
      console.error("Error fetching team data:", error);
      addToast("Failed to load team data", "error");
      setTeam(null);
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
            <Link to="/dashboard" className="nav-item active">
              <i className="fas fa-home"></i> Dashboard
            </Link>
            <Link to="/team" className="nav-item">
              <i className="fas fa-users"></i> Team Profile
            </Link>
            <Link to="/team/video" className="nav-item">
              <i className="fas fa-video"></i> Video Submission
            </Link>
            <Link to="/leaderboard" className="nav-item">
              <i className="fas fa-trophy"></i> Leaderboard
            </Link>
            <Link to="/chat" className="nav-item">
              <i className="fas fa-comments"></i> Chat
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
            <Link to="/dashboard" className="nav-item active">
              <i className="fas fa-home"></i> Dashboard
            </Link>
          </nav>
        </div>
        <div className="dashboard-content">
          <h2 className="page-title">Team Dashboard</h2>
          <div className="text-center py-12">
            <h3 style={{ fontSize: "1.5rem", marginBottom: "20px" }}>No Team Found</h3>
            <p style={{ marginBottom: "30px", color: "#666" }}>
              {user?.role === "TEAM_LEAD"
                ? "Create your team to get started"
                : "You haven't been added to a team yet"}
            </p>
            {user?.role === "TEAM_LEAD" && (
              <Link
                to="/team/create"
                className="submit-btn"
                style={{ display: "inline-block", textDecoration: "none" }}
              >
                Create Team
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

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
                to="/team/video"
                className={`nav-item ${location.pathname === "/team/video" ? "active" : ""}`}
              >
                <i className="fas fa-video"></i> Video Submission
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
              onClick={handleLogout}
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
        <h2 className="page-title">Team Dashboard</h2>

        {/* Summary Cards */}
        <div className="summary-cards">
          <div className="card blue">
            {stats.membersCount}
            <span>Team Members</span>
          </div>
          <div className="card teal">
            {stats.evaluatorsAssigned}/3
            <span>Evaluators</span>
          </div>
          <div className="card light-blue">
            {stats.averageScore > 0 ? stats.averageScore.toFixed(1) : "N/A"}
            <span>Average Score</span>
          </div>
          <div className="card salmon">
            {stats.status}
            <span>Status</span>
          </div>
        </div>

        {/* Team Overview */}
        <div className="overview-section">
          <h3 className="section-title">Team Overview</h3>
          <div className="profile-card">
            <p>
              <strong>Team Name:</strong> {team.teamName}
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

        {/* Evaluations */}
        {evaluations.length > 0 && (
          <div className="overview-section">
            <h3 className="section-title">Evaluations</h3>
            <div className="profile-card">
              {evaluations.map((evaluation, index) => (
                <div
                  key={index}
                  style={{
                    borderLeft: "4px solid #2563eb",
                    paddingLeft: "15px",
                    marginBottom: "20px",
                  }}
                >
                  <p>
                    <strong>Evaluator:</strong> {evaluation.evaluator?.name || "N/A"}
                  </p>
                  <p>
                    <strong>Score:</strong> {evaluation.score}/100
                  </p>
                  {evaluation.comments && (
                    <p>
                      <strong>Comments:</strong> {evaluation.comments}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        {user?.role === "TEAM_LEAD" && (
          <div className="overview-section">
            <h3 className="section-title">Quick Actions</h3>
            <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
              <Link
                to="/team/update"
                className="submit-btn"
                style={{ textDecoration: "none", display: "inline-block" }}
              >
                Edit Team
              </Link>
              <Link
                to="/team/members"
                className="submit-btn"
                style={{
                  textDecoration: "none",
                  display: "inline-block",
                  background: "#14b8a6",
                }}
              >
                Manage Members
              </Link>
              <Link
                to="/team/video"
                className="submit-btn"
                style={{
                  textDecoration: "none",
                  display: "inline-block",
                  background: "#8b5cf6",
                }}
              >
                {team.status === "submitted" ? "View Submission" : "Submit Video"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamDashboard;
