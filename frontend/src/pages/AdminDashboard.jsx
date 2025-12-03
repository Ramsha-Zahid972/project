import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "../styles/AdminDashboard.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalTeams: 0,
    totalEvaluators: 0,
    totalProjects: 0,
  });

  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    const fetchDashboard = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/admin/dashboard", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Error fetching dashboard data");
      }
    };

    fetchDashboard();
  }, []);

  return (
    <div className="dashboard-wrapper">
      {/* Sidebar */}

   <div className="sidebar">
  <div className="sidebar-header">Admin Panel</div>
  <nav className="sidebar-nav">
    <Link to="/admin-dashboard" className="nav-item">Dashboard</Link>
    <Link to="/admin/manage-teams" className="nav-item">Manage Teams</Link>
    <Link to="/admin/manage-evaluators" className="nav-item">Manage Evaluators</Link>
    <Link to="/admin/assign-evaluators" className="nav-item">Assign Evaluators</Link>
    <Link to="/admin/video-submissions" className="nav-item">Video Submissions</Link>
    <Link to="/admin/leaderboard" className="nav-item">Leaderboard</Link>
    <Link to="/admin/results-announcement" className="nav-item">Results Announcement</Link>
    <Link to="/admin/chat-support" className="nav-item">Chat Support</Link>
    <Link to="/admin-profile" className="nav-item">Profile</Link>
  </nav>
</div>


      {/* Dashboard Content */}
      <div className="dashboard-content">
        <div className="dashboard-header">Admin Dashboard</div>
        {error && <p className="error">{error}</p>}

        {/* Quick Stats Cards */}
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3>Total Teams</h3>
            <p>{stats.totalTeams}</p>
          </div>
          <div className="dashboard-card">
            <h3>Total Evaluators</h3>
            <p>{stats.totalEvaluators}</p>
          </div>
          <div className="dashboard-card">
            <h3>Submitted Projects</h3>
            <p>{stats.totalProjects}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
