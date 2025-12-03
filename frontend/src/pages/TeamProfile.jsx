import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../styles/TeamProfile.css";

// Icons
const DashboardIcon = () => <i className="fas fa-tachometer-alt"></i>;
const ProfileIcon = () => <i className="fas fa-user-circle"></i>;
const VideoIcon = () => <i className="fas fa-video"></i>;
const SubmissionIcon = () => <i className="fas fa-file-alt"></i>;
const FeedbackIcon = () => <i className="fas fa-comment-dots"></i>;
const LeaderboardIcon = () => <i className="fas fa-trophy"></i>;
const ResultsIcon = () => <i className="fas fa-poll"></i>;
const LogoutIcon = () => <i className="fas fa-sign-out-alt"></i>;

const TeamProfile = () => {
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

  // Fetch team profile
  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return navigate("/signin");

        const res = await axios.get(`${API}/api/teams/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setTeam(res.data);
        setError("");
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/signin");
        } else {
          setError(err.response?.data?.message || "Failed to load profile");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, [navigate, API]);

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  const handleEditProfile = () => navigate("/edit-team-profile");

  if (loading) return <h3 className="loading-message">Loading Profile...</h3>;

  return (
    <div className="team-page-layout">
      {/* Sidebar */}
      <aside className="team-sidebar">
        <div className="sidebar-header">Team Dashboard</div>
        <nav className="sidebar-nav">
          <Link to="/team-dashboard" className="nav-item">
            <DashboardIcon /> Dashboard
          </Link>
          <Link to="/team-profile" className="nav-item active">
            <ProfileIcon /> Profile
          </Link>
          <Link to="/videosubmission" className="nav-item">
            <VideoIcon /> Video Submission
          </Link>
          <Link to="/submission-status" className="nav-item">
            <SubmissionIcon /> Submission Status
          </Link>
          <Link to="/feedback" className="nav-item">
            <FeedbackIcon /> Feedback
          </Link>
          <Link to="/leaderboard" className="nav-item">
            <LeaderboardIcon /> Leaderboard
          </Link>
          <Link to="/team/results" className="nav-item">
            <ResultsIcon /> Results
          </Link>
          <button className="nav-item logout-link" onClick={handleLogout}>
            <LogoutIcon /> Logout
          </button>
        </nav>
      </aside>

      {/* Profile Content */}
      <div className="profile-content-area">
        <h2 className="profile-title">Team Profile</h2>
        {error && <div className="error-message">{error}</div>}

        {team ? (
          <div className="profile-card">
            <div className="profile-details">
              <p><strong>Team Name:</strong> {team.teamName}</p>
              <p><strong>Team Leader:</strong> {team.teamLeader}</p>
              <p><strong>Email:</strong> {team.email}</p>
              <p><strong>Phone:</strong> {team.phone || "N/A"}</p>
              <p><strong>Project Title:</strong> {team.projectTitle}</p>
              <p><strong>Evaluator Assigned:</strong> {team.evaluatorAssigned || "Not Assigned"}</p>
              <p><strong>Role:</strong> Team</p>
            </div>
            <button className="edit-profile-btn" onClick={handleEditProfile}>
              <i className="fas fa-edit"></i> Edit Profile
            </button>


          </div>
        ) : (
          <p>No team data available</p>
        )}
      </div>
    </div>
  );
};

export default TeamProfile;
