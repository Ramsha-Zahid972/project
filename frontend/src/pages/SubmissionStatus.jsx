import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "../styles/SubmissionStatus.css";

// Sidebar Icons (same as dashboard)
const DashboardIcon = () => <i className="fas fa-tachometer-alt"></i>;
const ProfileIcon = () => <i className="fas fa-user-circle"></i>;
const VideoIcon = () => <i className="fas fa-video"></i>;
const SubmissionIcon = () => <i className="fas fa-file-alt"></i>;
const FeedbackIcon = () => <i className="fas fa-comment-dots"></i>;
const LeaderboardIcon = () => <i className="fas fa-trophy"></i>;
const ResultsIcon = () => <i className="fas fa-poll"></i>;
const LogoutIcon = () => <i className="fas fa-sign-out-alt"></i>;

export default function SubmissionStatus() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return navigate("/signin");

        const res = await axios.get(`${API}/api/videos/status`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setStatus(res.data); // { submissionStatus: "Submitted", videoLink: "...", submittedAt: "..." }
      } catch (err) {
        console.error("Error fetching submission status:", err);
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/signin");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, [API, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/signin");
  };

  if (loading) return <h3 className="loading-message">Loading Submission Status...</h3>;

  return (
    <div className="team-page-layout">
      {/* Sidebar */}
      <aside className="team-sidebar">
        <div className="sidebar-header">Team Dashboard</div>
        <nav className="sidebar-nav">
          <Link to="/team-dashboard" className={`nav-item ${location.pathname === "/team-dashboard" ? "active" : ""}`}>
            <DashboardIcon /> Dashboard
          </Link>
          <Link to="/team-profile" className={`nav-item ${location.pathname === "/team-profile" ? "active" : ""}`}>
            <ProfileIcon /> Profile
          </Link>
          <Link to="/videosubmission" className="nav-item"><VideoIcon /> Video Submission</Link>
          <Link to="/submission-status" className={`nav-item ${location.pathname === "/submission-status" ? "active" : ""}`}>
            <SubmissionIcon /> Submission Status
          </Link>
          <Link to="/feedback" className="nav-item"><FeedbackIcon /> Feedback</Link>
          <Link to="/leaderboard" className="nav-item"><LeaderboardIcon /> Leaderboard</Link>
          <Link to="/team/results" className="nav-item"><ResultsIcon /> Results</Link>
          <button className="nav-item logout-link" onClick={handleLogout}><LogoutIcon /> Logout</button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="dashboard-content">
        <h2 className="page-title">📊 Submission Status</h2>

        {status ? (
         <div className="status-card">
       <p><strong>Status:</strong> {status.submissionStatus || "Pending"}</p>
      <p><strong>Submitted At:</strong> {status.submittedAt ? new Date(status.submittedAt).toLocaleString() : "N/A"}</p>
  
      <p><strong>Team Name:</strong> {status.teamName || "N/A"}</p>   
      <p><strong>Topic:</strong> {status.topic || "N/A"}</p>         
       <p><strong>Description:</strong> {status.description || "N/A"}</p> 
      <p><strong>Outcomes:</strong> {status.outcomes || "N/A"}</p>   

       {status.videoLink && (
         <p>
       <strong>Video Link:</strong>{" "}
      <a href={status.videoLink} target="_blank" rel="noopener noreferrer">
        {status.videoLink}
      </a>
    </p>
  )}
</div>
        ) : (
          <p>No submission found for your team.</p>
        )}
      </div>
    </div>
  );
}
