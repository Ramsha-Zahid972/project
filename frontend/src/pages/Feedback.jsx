import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "../styles/Feedback.css";

const Feedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const teamId = localStorage.getItem("teamId"); // assume stored at login

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/feedback/team/${teamId}`);
        setFeedbacks(res.data.feedback || []);
      } catch (err) {
        console.error("Error fetching feedback:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeedback();
  }, [teamId]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/signin");
  };

  return (
    <div className="team-page-layout">
      {/* Sidebar */}
      <aside className="team-sidebar">
        <div className="sidebar-header">Team Dashboard</div>
        <nav className="sidebar-nav">
          <Link to="/team-dashboard" className={`nav-item ${location.pathname === "/team-dashboard" ? "active" : ""}`}>
            <i className="fas fa-tachometer-alt"></i> Dashboard
          </Link>
          <Link to="/team-profile" className={`nav-item ${location.pathname === "/team-profile" ? "active" : ""}`}>
            <i className="fas fa-user-circle"></i> Profile
          </Link>
          <Link to="/videosubmission" className="nav-item"><i className="fas fa-video"></i> Video Submission</Link>
          <Link to="/submission-status" className="nav-item"><i className="fas fa-file-alt"></i> Submission Status</Link>
          <Link to="/feedback" className={`nav-item ${location.pathname === "/feedback" ? "active" : ""}`}>
            <i className="fas fa-comment-dots"></i> Feedback
          </Link>
          <Link to="/leaderboard" className="nav-item"><i className="fas fa-trophy"></i> Leaderboard</Link>
          <Link to="/results" className="nav-item"><i className="fas fa-poll"></i> Results</Link>
          <button className="nav-item logout-link" onClick={handleLogout}><i className="fas fa-sign-out-alt"></i> Logout</button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="dashboard-content">
        <h2 className="page-title">📩 Feedback Received</h2>
        {loading ? (
          <p>Loading feedback...</p>
        ) : feedbacks.length > 0 ? (
          feedbacks.map((fb, idx) => (
            <div key={idx} className="feedback-card">
              <p><strong>Evaluator:</strong> {fb.evaluatorName || "Anonymous"}</p>
              <p><strong>Score:</strong> {fb.total}/100</p>
              <p><strong>Comments:</strong> {fb.comments}</p>
            </div>
          ))
        ) : (
          <p>No feedback received yet.</p>
        )}
      </div>
    </div>
  );
};

export default Feedback;
