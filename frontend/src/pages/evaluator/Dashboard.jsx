import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { evaluatorAPI, evaluationAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/EvaluatorDashboard.css";

const EvaluatorDashboard = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [evaluatedTeams, setEvaluatedTeams] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    assigned: 0,
    evaluated: 0,
    pending: 0,
  });

  useEffect(() => {
    fetchAssignedTeams();
  }, []);

  const fetchAssignedTeams = async () => {
    try {
      const response = await evaluatorAPI.getAssignedTeams();
      const assignedTeams = response.data.teams || [];
      setTeams(assignedTeams);

      // Fetch evaluations for each team to check if already evaluated
      const evaluatedSet = new Set();
      let evaluatedCount = 0;

      for (const team of assignedTeams) {
        try {
          const evalResponse = await evaluationAPI.getTeamEvaluations(team._id);
          const evaluations = evalResponse.data.evaluations || [];
          const hasEvaluation = evaluations.some((e) => {
            const evaluatorId = e.evaluator?._id || e.evaluator;
            const userId = user?._id;
            return (
              evaluatorId?.toString() === userId?.toString() ||
              evaluatorId === userId
            );
          });
          if (hasEvaluation) {
            evaluatedSet.add(team._id);
            evaluatedCount++;
          }
        } catch (error) {
          console.error(`Error fetching evaluations for team ${team._id}:`, error);
          // Team might not have evaluations yet or access denied (should be fixed now)
        }
      }

      setEvaluatedTeams(evaluatedSet);
      setStats({
        assigned: assignedTeams.length,
        evaluated: evaluatedCount,
        pending: assignedTeams.length - evaluatedCount,
      });
    } catch (error) {
      addToast("Failed to load assigned teams", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="evaluator-page-layout">
        <div className="evaluator-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/evaluator/dashboard" className="nav-item active">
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
    <div className="evaluator-page-layout">
      <div className="evaluator-sidebar">
        <div className="sidebar-header">EduCompete</div>
        <div style={{ padding: "0 30px 15px", fontSize: "0.9rem", color: "#666" }}>
          <div style={{ fontWeight: "600", marginBottom: "5px" }}>{user?.name}</div>
          <div style={{ fontSize: "0.8rem", textTransform: "capitalize" }}>Evaluator</div>
        </div>
        <nav className="sidebar-nav">
          <Link
            to="/evaluator/dashboard"
            className={`nav-item ${location.pathname === "/evaluator/dashboard" ? "active" : ""}`}
          >
            <i className="fas fa-home"></i> Dashboard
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
        <h2 className="page-title">Evaluator Dashboard</h2>

        {/* Stats Cards */}
        <div className="summary-cards">
          <div className="card">
            <h3>{stats.assigned}</h3>
            <p>Assigned Teams</p>
          </div>
          <div className="card">
            <h3>{stats.evaluated}</h3>
            <p>Evaluated</p>
          </div>
          <div className="card">
            <h3>{stats.pending}</h3>
            <p>Pending</p>
          </div>
        </div>

        {/* Assigned Teams */}
        <div className="overview-section">
          <h3 className="section-title">Assigned Teams</h3>
          {teams.length === 0 ? (
            <div className="profile-card">
              <p>No teams assigned yet. Please wait for admin to assign teams.</p>
            </div>
          ) : (
            <div className="profile-card">
              {teams.map((team) => (
                <div
                  key={team._id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "20px",
                    marginBottom: "15px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: "1.2rem", fontWeight: "600", marginBottom: "10px" }}>
                        {team.teamName}
                      </h4>
                      {team.topic && (
                        <p style={{ color: "#666", marginBottom: "5px" }}>Topic: {team.topic}</p>
                      )}
                      <p style={{ color: "#999", textTransform: "capitalize" }}>
                        Status: {team.status}
                      </p>
                    </div>
                    {evaluatedTeams.has(team._id) ? (
                      <Link
                        to={`/evaluator/evaluate/${team._id}`}
                        className="evaluate-btn"
                        style={{ 
                          textDecoration: "none",
                          opacity: 0.7,
                          cursor: "default",
                          pointerEvents: "auto"
                        }}
                      >
                        Evaluated
                      </Link>
                    ) : (
                      <Link
                        to={`/evaluator/evaluate/${team._id}`}
                        className="evaluate-btn"
                        style={{ textDecoration: "none" }}
                      >
                        {team.status === "submitted" ? "Evaluate" : "View"}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EvaluatorDashboard;
