import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/EditTeamProfile.css";

const EditTeamProfile = () => {
  const [formData, setFormData] = useState({
    teamName: "",
    teamLeader: "",
    phone: "",
    projectTitle: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return navigate("/signin");

        const res = await axios.get(`${API}/api/teams/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setFormData({
          teamName: res.data.teamName || "",
          teamLeader: res.data.teamLeader || "",
          phone: res.data.phone || "",
          projectTitle: res.data.projectTitle || "",
        });
      } catch (err) {
  console.error("Failed to load profile:", err.message);
  setError("Failed to load profile");
}
    };
    fetchProfile();
  }, [API, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/api/teams/me`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccess("Profile updated successfully!");
      // ✅ Redirect after success (optional)
      setTimeout(() => navigate("/team-profile"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="edit-profile-container">
      <h2>Edit Team Profile</h2>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit} className="edit-profile-form">
        <label>Team Name</label>
        <input
          type="text"
          value={formData.teamName}
          onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
        />

        <label>Team Leader</label>
        <input
          type="text"
          value={formData.teamLeader}
          onChange={(e) => setFormData({ ...formData, teamLeader: e.target.value })}
        />

        <label>Phone</label>
        <input
          type="text"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />

        <label>Project Title</label>
        <input
          type="text"
          value={formData.projectTitle}
          onChange={(e) => setFormData({ ...formData, projectTitle: e.target.value })}
        />

        <button type="submit" className="save-btn">Save Changes</button>
      </form>
    </div>
  );
};

export default EditTeamProfile;
