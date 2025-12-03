import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { adminAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/AdminDashboard.css";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    teams: { total: 0, submitted: 0, draft: 0 },
    evaluators: { total: 0, approved: 0, pending: 0 },
    evaluations: { total: 0 },
    assignments: { teamsWithFullEvaluators: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      addToast(error.response?.data?.message || "Failed to load dashboard stats", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignEvaluators = async () => {
    try {
      await adminAPI.assignEvaluators();
      addToast("Evaluators assigned successfully!", "success");
      fetchStats();
    } catch (error) {
      addToast(error.response?.data?.message || "Failed to assign evaluators", "error");
    }
  };

  const handlePublishResults = async () => {
    if (!window.confirm("Are you sure you want to publish results? This will calculate final rankings.")) {
      return;
    }

    try {
      await adminAPI.publishResults();
      addToast("Results published successfully!", "success");
      fetchStats();
    } catch (error) {
      addToast(error.response?.data?.message || "Failed to publish results", "error");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <div className="sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/admin/dashboard" className="nav-item active">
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
        <h2 className="page-title">Admin Dashboard</h2>

        {/* Stats Cards */}
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3>Total Teams</h3>
            <p>{stats.teams.total}</p>
            <p style={{ fontSize: "0.9rem", color: "#666", marginTop: "10px" }}>
              {stats.teams.submitted} submitted, {stats.teams.draft} draft
            </p>
          </div>
          <div className="dashboard-card">
            <h3>Evaluators</h3>
            <p>{stats.evaluators.total}</p>
            <p style={{ fontSize: "0.9rem", color: "#666", marginTop: "10px" }}>
              {stats.evaluators.approved} approved, {stats.evaluators.pending} pending
            </p>
          </div>
          <div className="dashboard-card">
            <h3>Evaluations</h3>
            <p>{stats.evaluations.total}</p>
          </div>
          <div className="dashboard-card">
            <h3>Teams with Evaluators</h3>
            <p>{stats.assignments.teamsWithFullEvaluators}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="overview-section">
          <h3 className="section-title">Quick Actions</h3>
          <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
            <button onClick={handleAssignEvaluators} className="dashboard-btn">
              Assign Evaluators
            </button>
            <button
              onClick={handlePublishResults}
              className="dashboard-btn"
              style={{ background: "#14b8a6" }}
            >
              Publish Results
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
