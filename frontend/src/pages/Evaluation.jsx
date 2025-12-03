import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import {
  FaTachometerAlt,
  FaFileAlt,
  FaHistory,
  FaUserCircle,
  FaSignOutAlt,
} from "react-icons/fa";
import { useToast } from "../context/ToastContext";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const Evaluation = () => {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  const [submission, setSubmission] = useState(null);
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    const fetchSubmission = async () => {
      if (!submissionId) {
        setSubmission(null);
        setLoading(false);
        setError("Select a submission from your dashboard to start evaluating.");
        return;
      }
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API}/api/submissions/${submissionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSubmission(res.data.item);
        setError("");
      } catch (err) {
        const message =
          err.response?.data?.message || "Error fetching submission";
        setError(message);
        addToast(message, "error");
      } finally {
        setLoading(false);
      }
    };
    fetchSubmission();
  }, [submissionId, addToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!submissionId) {
      const message = "Please select a submission before submitting.";
      setError(message);
      addToast(message, "warning");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API}/api/submissions/${submissionId}/evaluate`,
        { score, feedback },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      addToast("Evaluation submitted successfully!", "success");
      navigate("/evaluator-history");
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Error submitting evaluation";
      setError(message);
      addToast(message, "error");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  return (
    <div className="evaluator-page-layout">
      {/* Sidebar */}
      <aside className="evaluator-sidebar">
        <div className="sidebar-header">Evaluator Dashboard</div>
        <nav className="sidebar-nav">
          <Link
            to="/evaluator-dashboard"
            className={`nav-item ${location.pathname === "/evaluator-dashboard" ? "active" : ""}`}
          >
            <FaTachometerAlt /> Dashboard
          </Link>
          <Link
            to={submissionId ? `/evaluation/${submissionId}` : "/evaluation"}
            className={`nav-item ${location.pathname.startsWith("/evaluation") ? "active" : ""}`}
          >
            <FaFileAlt /> Evaluation
          </Link>
          <Link
            to="/evaluator-history"
            className={`nav-item ${location.pathname === "/evaluator-history" ? "active" : ""}`}
          >
            <FaHistory /> Evaluation History
          </Link>
          <Link
            to="/evaluator-profile"
            className={`nav-item ${location.pathname === "/evaluator-profile" ? "active" : ""}`}
          >
            <FaUserCircle /> Profile
          </Link>
          <div className="nav-item logout-link" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="dashboard-content">
        <h2 className="page-title">Evaluation Form</h2>
        {error && <p className="error-message">{error}</p>}
        {loading ? (
          <p>Loading submission...</p>
        ) : submission ? (
          <form className="evaluation-form" onSubmit={handleSubmit}>
            <h3>{submission.title}</h3>
            <p><b>Team:</b> {submission.team?.teamName}</p>

            {/* ✅ Show video link instead of player */}
            {submission.videoUrl && (
              <p>
                <b>Video Link:</b>{" "}
                <a href={submission.videoUrl} target="_blank" rel="noopener noreferrer">
                  Watch Video
                </a>
              </p>
            )}

            <div className="form-group">
              <label htmlFor="score">Score (out of 100):</label>
              <input
                id="score"
                type="number"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                min="0"
                max="100"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="feedback">Feedback:</label>
              <textarea
                id="feedback"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows="4"
                required
              />
            </div>

            <button type="submit" className="submit-btn">Submit Evaluation</button>
          </form>
        ) : (
          <div>
            <p>{error || "No submission found"}</p>
            <p>
              Go to your{" "}
              <Link to="/evaluator-dashboard">dashboard</Link> and pick a pending submission.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Evaluation;
