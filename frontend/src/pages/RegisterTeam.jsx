import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../styles/RegisterTeam.css";

const RegisterTeam = () => {
  const [formData, setFormData] = useState({
    teamName: "",
    teamLeader: "",
    email: "",
    projectTitle: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:5000/api/teams/register", formData);

      if (res.data.existingTeam) {
        setMessage("Team already registered!");
      } else {
        setMessage("Team registered successfully!");
        setTimeout(() => navigate("/signin"), 2000);
      }
    } catch (err) {
  if (err.response && err.response.data && err.response.data.message) {
    setMessage(err.response.data.message); // backend ka message show hoga
  } else {
    setMessage("Error submitting registration. Please try again!"); // fallback
  }
}
  };

  return (
    <div className="register-page">
      <div className="register-container">
    
        <h1>Register as Team</h1>

        <form onSubmit={handleSubmit} className="register-form">
          <label>Team Name</label>
          <input
            type="text"
            name="teamName"
            value={formData.teamName}
            onChange={handleChange}
            required
          />

          <label>Team Leader Name</label>
          <input
            type="text"
            name="teamLeader"
            value={formData.teamLeader}
            onChange={handleChange}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Project Title</label>
          <input
            type="text"
            name="projectTitle"
            value={formData.projectTitle}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button type="submit" className="submit-btn">
            Register
          </button>
        </form>

        {message && <p className="message">{message}</p>}

        <p className="signin-link">
          If you already registered, <Link to="/signin">Sign In here</Link>.
        </p>
      </div>
    </div>
  );
};

export default RegisterTeam;
