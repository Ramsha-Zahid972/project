import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { evaluatorAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/AdminDashboard.css";

const ManageEvaluators = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [evaluators, setEvaluators] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvaluators();
  }, []);

  const fetchEvaluators = async () => {
    try {
      const response = await evaluatorAPI.getAllEvaluators();
      setEvaluators(response.data.evaluators || []);
    } catch (error) {
      addToast("Failed to load evaluators", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await evaluatorAPI.approveEvaluator(id);
      addToast("Evaluator approved successfully!", "success");
      fetchEvaluators();
    } catch (error) {
      addToast(error.response?.data?.message || "Failed to approve evaluator", "error");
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

  const pendingEvaluators = evaluators.filter((e) => !e.isApproved);
  const approvedEvaluators = evaluators.filter((e) => e.isApproved);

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
        <h2 className="page-title">Manage Evaluators</h2>

        {/* Pending Evaluators */}
        {pendingEvaluators.length > 0 && (
          <div className="overview-section">
            <h3 className="section-title">
              Pending Approval ({pendingEvaluators.length})
            </h3>
            <div className="dashboard-table">
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Qualification</th>
                    <th>Experience</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingEvaluators.map((evaluator) => (
                    <tr key={evaluator._id}>
                      <td>{evaluator.name}</td>
                      <td>{evaluator.email}</td>
                      <td>{evaluator.qualification}</td>
                      <td>{evaluator.experience}</td>
                      <td>
                        <button
                          onClick={() => handleApprove(evaluator._id)}
                          className="dashboard-btn"
                          style={{ background: "#14b8a6", fontSize: "14px", padding: "8px 16px" }}
                        >
                          Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Approved Evaluators */}
        <div className="overview-section">
          <h3 className="section-title">
            Approved Evaluators ({approvedEvaluators.length})
          </h3>
          {approvedEvaluators.length === 0 ? (
            <div className="profile-card">
              <p>No approved evaluators yet</p>
            </div>
          ) : (
            <div className="dashboard-table">
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Qualification</th>
                    <th>Experience</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedEvaluators.map((evaluator) => (
                    <tr key={evaluator._id}>
                      <td>{evaluator.name}</td>
                      <td>{evaluator.email}</td>
                      <td>{evaluator.qualification}</td>
                      <td>{evaluator.experience}</td>
                      <td>
                        <span
                          style={{
                            padding: "4px 12px",
                            background: "#d1fae5",
                            color: "#065f46",
                            borderRadius: "12px",
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                        >
                          Approved
                        </span>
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

export default ManageEvaluators;
