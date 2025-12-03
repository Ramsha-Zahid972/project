import { useEffect, useState } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import { teamAPI, evaluationAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/EvaluatorDashboard.css";

const EvaluateTeam = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [team, setTeam] = useState(null);
  const [formData, setFormData] = useState({
    score: "",
    comments: "",
  });
  const [hasEvaluation, setHasEvaluation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTeam();
  }, [teamId]);

  const fetchTeam = async () => {
    try {
      const response = await teamAPI.getTeam(teamId);
      setTeam(response.data.team);

      // Try to fetch existing evaluation
      try {
        const evalResponse = await evaluationAPI.getTeamEvaluations(teamId);
        const evaluations = evalResponse.data.evaluations || [];
        const myEvaluation = evaluations.find(
          (e) => e.evaluator?._id === user?._id || e.evaluator?._id?.toString() === user?._id?.toString()
        );
        if (myEvaluation) {
          setHasEvaluation(true);
          setFormData({
            score: myEvaluation.score,
            comments: myEvaluation.comments || "",
          });
        }
      } catch (error) {
        // No existing evaluation
        setHasEvaluation(false);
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
    setError("");

    if (!formData.score || formData.score < 0 || formData.score > 100) {
      setError("Score must be between 0 and 100");
      return;
    }

    setLoading(true);
    try {
      await evaluationAPI.submitEvaluation(teamId, {
        score: parseInt(formData.score),
        comments: formData.comments,
      });
      addToast("Evaluation submitted successfully!", "success");
      // Navigate back to dashboard after a short delay
      setTimeout(() => {
        navigate("/evaluator/dashboard");
      }, 1500);
    } catch (error) {
      const message = error.response?.data?.message || "Failed to submit evaluation";
      setError(message);
      addToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="evaluator-page-layout">
        <div className="evaluator-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/evaluator/dashboard" className="nav-item">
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
      <div className="evaluator-page-layout">
        <div className="evaluator-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/evaluator/dashboard" className="nav-item">
              <i className="fas fa-arrow-left"></i> Back
            </Link>
          </nav>
        </div>
        <div className="dashboard-content">
          <div className="text-center py-12">
            <p style={{ color: "#666" }}>Team not found</p>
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
          <div style={{ fontSize: "0.8rem" }}>Evaluator</div>
        </div>
        <nav className="sidebar-nav">
          <Link
            to="/evaluator/dashboard"
            className={`nav-item ${location.pathname === "/evaluator/dashboard" ? "active" : ""}`}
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
          {hasEvaluation ? "View Evaluation" : "Evaluate"}: {team.teamName}
        </h2>
        {error && (
          <div className="error-message">{error}</div>
        )}
        {hasEvaluation && (
          <div style={{
            background: "#d1fae5",
            color: "#065f46",
            padding: "12px",
            borderRadius: "8px",
            marginBottom: "20px",
            border: "1px solid #34d399"
          }}>
            <i className="fas fa-check-circle" style={{ marginRight: "8px" }}></i>
            You have already submitted an evaluation for this team. View your evaluation below.
          </div>
        )}

        {/* Team Info */}
        <div className="overview-section">
          <h3 className="section-title">Team Information</h3>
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

        {/* Evaluation Form */}
        <div className="overview-section">
          <h3 className="section-title">{hasEvaluation ? "Your Evaluation" : "Submit Evaluation"}</h3>
          <div className="video-form">
            {hasEvaluation ? (
              <div>
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ display: "block", fontWeight: "600", marginBottom: "8px", color: "#374151" }}>
                    Score
                  </label>
                  <div style={{
                    padding: "12px",
                    background: "#f3f4f6",
                    borderRadius: "8px",
                    fontSize: "1.2rem",
                    fontWeight: "600",
                    color: "#1f2937"
                  }}>
                    {formData.score}/100
                  </div>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label style={{ display: "block", fontWeight: "600", marginBottom: "8px", color: "#374151" }}>
                    Comments
                  </label>
                  <div style={{
                    padding: "12px",
                    background: "#f3f4f6",
                    borderRadius: "8px",
                    minHeight: "100px",
                    color: "#1f2937",
                    whiteSpace: "pre-wrap"
                  }}>
                    {formData.comments || "No comments provided"}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/evaluator/dashboard")}
                  style={{
                    width: "100%",
                    padding: "12px",
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "1rem"
                  }}
                >
                  Back to Dashboard
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div>
                  <label>
                    Score (0-100) <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="number"
                    name="score"
                    min="0"
                    max="100"
                    placeholder="Enter score (0-100)"
                    value={formData.score}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Comments</label>
                  <textarea
                    name="comments"
                    rows={6}
                    placeholder="Provide feedback and comments..."
                    value={formData.comments}
                    onChange={handleChange}
                  />
                </div>

                <div style={{ display: "flex", gap: "15px", marginTop: "20px" }}>
                  <button
                    type="button"
                    onClick={() => navigate("/evaluator/dashboard")}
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
                  <button type="submit" className="evaluate-btn" disabled={loading} style={{ flex: 1 }}>
                    {loading ? "Submitting..." : "Submit Evaluation"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EvaluateTeam;
