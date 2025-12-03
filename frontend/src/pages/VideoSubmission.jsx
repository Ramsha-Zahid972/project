import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";   // ✅ import axios
import "../styles/VideoSubmission.css";
import { useToast } from "../context/ToastContext";


const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

// Icons (same as TeamDashboard)
const DashboardIcon = () => <i className="fas fa-tachometer-alt"></i>;
const ProfileIcon = () => <i className="fas fa-user-circle"></i>;
const VideoIcon = () => <i className="fas fa-video"></i>;
const SubmissionIcon = () => <i className="fas fa-file-alt"></i>;
const FeedbackIcon = () => <i className="fas fa-comment-dots"></i>;
const LeaderboardIcon = () => <i className="fas fa-trophy"></i>;
const ResultsIcon = () => <i className="fas fa-poll"></i>;
const LogoutIcon = () => <i className="fas fa-sign-out-alt"></i>;


export default function VideoSubmission() {
  const [form, setForm] = useState({
    teamName: "",
    topic: "",
    outcomes: "",
    description: "",
    videoLink: "",
  });

  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Updated handleSubmit with backend call
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/signin");

      const res = await axios.post(`${API}/api/videos/submit`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Submission response:", res.data);

      // Show success briefly then redirect
      setSuccess(true);
      addToast("Video submitted successfully!", "success");
      setTimeout(() => {
        setSuccess(false);
        navigate("/submission-status");
      }, 2000);
    } catch (err) {
      console.error("Error submitting video:", err);
      addToast(
        err.response?.data?.message || "Could not submit video. Try again.",
        "error"
      );
    }
  };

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
            <DashboardIcon /> Dashboard
          </Link>
          <Link to="/team-profile" className={`nav-item ${location.pathname === "/team-profile" ? "active" : ""}`}>
            <ProfileIcon /> Profile
          </Link>
          <Link to="/videosubmission" className={`nav-item ${location.pathname === "/videosubmission" ? "active" : ""}`}>
            <VideoIcon /> Video Submission
          </Link>
          <Link to="/submission-status" className="nav-item"><SubmissionIcon /> Submission Status</Link>
          <Link to="/feedback" className="nav-item"><FeedbackIcon /> Feedback</Link>
          <Link to="/leaderboard" className="nav-item"><LeaderboardIcon /> Leaderboard</Link>
          <Link to="/team/results" className="nav-item"><ResultsIcon /> Results</Link>
          <button className="nav-item logout-link" onClick={handleLogout}><LogoutIcon /> Logout</button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="dashboard-content">
        <h2 className="page-title">🎥 Video Content Submission</h2>
        <p className="subtitle">
          Teams will upload their video links with topic, outcomes, and description
        </p>

        {success && (
          <div className="success-message">
            Your video submission has been successfully recorded!
          </div>
        )}

        <form onSubmit={handleSubmit} className="video-form">
          <div>
            <label>Team Name</label>
            <input
              type="text"
              name="teamName"
              value={form.teamName}
              onChange={handleChange}
              placeholder="Enter your team name"
              required
            />
          </div>

          <div>
            <label>Topic</label>
            <input
              type="text"
              name="topic"
              value={form.topic}
              onChange={handleChange}
              placeholder="Enter topic name"
              required
            />
          </div>

          <div>
            <label>Learning Outcomes</label>
            <textarea
              name="outcomes"
              value={form.outcomes}
              onChange={handleChange}
              placeholder="Write expected learning outcomes"
              required
            />
          </div>

          <div>
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Write short description"
              required
            />
          </div>

          <div>
            <label>Video Link</label>
            <input
              type="url"
              name="videoLink"
              value={form.videoLink}
              onChange={handleChange}
              placeholder="Paste Google Drive / YouTube link"
              required
            />
          </div>

          <button type="submit" className="submit-btn">
            Submit Video
          </button>
        </form>
      </div>
    </div>
  );
}
