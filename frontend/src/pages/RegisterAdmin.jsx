import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "../styles/RegisterEvaluator.css"; 

const RegisterAdmin = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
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
    const res = await axios.post("http://localhost:5000/api/admin/register", formData);

    if (res.data.message === "Admin already registered!") {
      setMessage("Admin already registered!");
    } else {
      setMessage("Admin registered successfully!");
      setTimeout(() => navigate("/signin"), 1500);
    }
  } catch (err) {
    // safe error handling
    if (err.response && err.response.data && err.response.data.message) {
      setMessage(err.response.data.message); // backend ka actual error show hoga
    } else {
      setMessage("Error submitting registration. Please try again!"); // fallback
    }
  }
};


  return (
    <div className="register-page">
      <div className="register-container">
        <h2>Register as Admin</h2>

        <form className="register-form" onSubmit={handleSubmit}>
          <label>Name</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required />

          <label>Email</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required />

          <label>Phone</label>
          <input type="text" name="phone" value={formData.phone} onChange={handleChange} required />

          <label>Password</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange} required />

          <button type="submit" className="submit-btn">Register</button>
        </form>

        {message && <p className="message">{message}</p>}

        <div className="signin-link">
          If you already registered, <Link to="/signin">Sign In here.</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterAdmin;
