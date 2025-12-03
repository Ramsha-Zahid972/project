import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { leaderboardAPI } from "../services/api";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import "../styles/Leaderboard.css";
import "../styles/TeamDashboard.css";
import "../styles/EvaluatorDashboard.css";
import "../styles/AdminDashboard.css";

const Leaderboard = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await leaderboardAPI.getLeaderboard();
      setLeaderboard(response.data.leaderboard || []);
    } catch (error) {
      addToast("Failed to load leaderboard", "error");
    } finally {
      setLoading(false);
    }
  };

  // Determine which sidebar to show based on user role
  const renderSidebar = () => {
    if (!isAuthenticated || !user) return null;

    const isTeam = user.role === "TEAM_LEAD" || user.role === "TEAM_MEMBER";
    const isEvaluator = user.role === "EVALUATOR";
    const isAdmin = user.role === "ADMIN";

    if (isTeam) {
      return (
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
      );
    }

    if (isEvaluator) {
      return (
        <div className="evaluator-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <div style={{ padding: "0 30px 15px", fontSize: "0.9rem", color: "#666" }}>
            <div style={{ fontWeight: "600", marginBottom: "5px" }}>{user?.name}</div>
            <div style={{ fontSize: "0.8rem" }}>Evaluator</div>
          </div>
          <nav className="sidebar-nav">
            <Link
              to="/evaluator/dashboard"
              className={`nav-item ${location.pathname === "/evaluator/dashboard" ? "active" : ""}`}
            >
              <i className="fas fa-home"></i> Dashboard
            </Link>
            <Link
              to="/leaderboard"
              className={`nav-item ${location.pathname === "/leaderboard" ? "active" : ""}`}
            >
              <i className="fas fa-trophy"></i> Leaderboard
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
      );
    }

    if (isAdmin) {
      return (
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
      );
    }

    return null;
  };

  if (loading) {
    if (isAuthenticated && user) {
      const layoutClass = user.role === "ADMIN" 
        ? "dashboard-wrapper" 
        : user.role === "EVALUATOR" 
        ? "evaluator-page-layout" 
        : "team-page-layout";

      return (
        <div className={layoutClass}>
          {renderSidebar()}
          <div className="dashboard-content">
            <div style={{ textAlign: "center", padding: "40px" }}>
              <div className="spinner" style={{ margin: "0 auto" }}></div>
              <p>Loading leaderboard...</p>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="leaderboard-section">
        <div className="leaderboard-loading">Loading leaderboard...</div>
      </div>
    );
  }

  const content = (
    <div className="leaderboard-section">
      <div className="leaderboard-header">
        <h2>🏆 Leaderboard</h2>
        <p>Top performing teams ranked by average score</p>
      </div>

      {leaderboard.length === 0 ? (
        <div className="leaderboard-loading">No teams on leaderboard yet</div>
      ) : (
        <>
          <div className="leaderboard-grid">
            {leaderboard.map((team, index) => (
              <div key={team._id} className="leader-card">
                <div className="rank-badge">{index + 1}</div>
                <div className="leader-info">
                  <p className="team-name">{team.teamName}</p>
                  <p className="team-meta">
                    Score: {team.averageScore ? team.averageScore.toFixed(1) : "N/A"} / 100
                  </p>
                  {team.evaluationCount && (
                    <p className="team-meta">{team.evaluationCount} evaluations</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="leaderboard-footer">
            Total Teams: {leaderboard.length}
          </div>
        </>
      )}
    </div>
  );

  // If authenticated, show with sidebar
  if (isAuthenticated && user) {
    const layoutClass = user.role === "ADMIN" 
      ? "dashboard-wrapper" 
      : user.role === "EVALUATOR" 
      ? "evaluator-page-layout" 
      : "team-page-layout";

    return (
      <div className={layoutClass}>
        {renderSidebar()}
        <div className="dashboard-content">
          {content}
        </div>
      </div>
    );
  }

  // Public view (no sidebar)
  return content;
};

export default Leaderboard;
