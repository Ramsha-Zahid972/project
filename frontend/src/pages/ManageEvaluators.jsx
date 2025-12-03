import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "../styles/AdminDashboard.css";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

function ManageEvaluators() {
  const [evaluators, setEvaluators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvaluators = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API}/api/admin/evaluators`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEvaluators(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Error fetching evaluators");
      } finally {
        setLoading(false);
      }
    };
    fetchEvaluators();
  }, []);

  const handleApprove = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/api/admin/manage-evaluators/${id}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvaluators(evaluators.map(ev => ev._id === id ? { ...ev, status: "approved" } : ev));
    } catch (err) {
      console.error("Error approving evaluator:", err);
    }
  };

  const handleReject = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/api/admin/manage-evaluators/${id}/reject`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvaluators(evaluators.map(ev => ev._id === id ? { ...ev, status: "rejected" } : ev));
    } catch (err) {
      console.error("Error rejecting evaluator:", err);
    }
  };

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
    <Link to="/admin/settings" className="nav-item">Settings/Profile</Link>
  </nav>
</div>


      {/* Content */}
      <div className="dashboard-content">
        <h2 className="page-title">Manage Evaluators</h2>

        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : (
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {evaluators.map(ev => (
                <tr key={ev._id}>
                  <td>{ev.name}</td>
                  <td>{ev.email}</td>
                  <td>{ev.status}</td>
                  <td>
                    {ev.status === "pending" && (
                      <>
                        <button onClick={() => handleApprove(ev._id)} className="approve-btn">Approve</button>
                        <button onClick={() => handleReject(ev._id)} className="reject-btn">Reject</button>
                      </>
                    )}
                    <button onClick={() => window.location.href=`/admin/evaluators/${ev._id}`}>View/Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ManageEvaluators;
