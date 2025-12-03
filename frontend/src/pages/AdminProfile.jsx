import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../styles/AdminDashboard.css";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const AdminProfile = () => {
  const [profile, setProfile] = useState({ name: "", email: "", role: "", password: "" });
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/signin");

      try {
        const res = await axios.get(`${API}/api/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(res.data);
        setError("");
      } catch (err) {
        const message = err.response?.data?.message || "Error fetching profile";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/api/admin/me`, {
        name: profile.name,
        email: profile.email,
        ...(profile.password && { password: profile.password }),
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Profile Updated!");
      setEditMode(false);
      setError("");
    } catch (err) {
      const message = err.response?.data?.message || "Error updating profile";
      setError(message);
      console.error("Error updating profile:", err);
    }
    setSaving(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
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


      {/* Profile Content */}
      <div className="dashboard-content">
        <h2 className="page-title">Admin Profile</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            {error && <p className="error-message" style={{ color: "red" }}>{error}</p>}
            <form className="profile-form" onSubmit={handleSave}>
              <div>
                <label>Role:</label>
                <p>{profile.role}</p>
              </div>
              <div>
                <label>Name:</label>
                {editMode ? (
                  <input type="text" name="name" value={profile.name} onChange={handleChange} />
                ) : (
                  <p>{profile.name}</p>
                )}
              </div>
              <div>
                <label>Email:</label>
                {editMode ? (
                  <input type="email" name="email" value={profile.email} onChange={handleChange} />
                ) : (
                  <p>{profile.email}</p>
                )}
              </div>
              <div>
                <label>Password:</label>
                {editMode ? (
                  <input
                    type="password"
                    name="password"
                    value={profile.password || ""}
                    onChange={handleChange}
                    placeholder="Enter new password"
                  />
                ) : (
                  <p>••••••••</p>
                )}
              </div>

              {editMode ? (
                <button type="submit" className="edit-btn" disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
              ) : (
                <button type="button" className="edit-btn" onClick={() => setEditMode(true)}>
                  Edit Profile
                </button>
              )}

              <button
                type="button"
                className="edit-btn"
                style={{ backgroundColor: "#ef4444", marginLeft: "10px" }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminProfile;
