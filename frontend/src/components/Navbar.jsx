import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Navbar.css";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getDashboardPath = () => {
    if (!user) return "/login";
    if (user.role === "TEAM_LEAD" || user.role === "TEAM_MEMBER") return "/dashboard";
    if (user.role === "EVALUATOR") return "/evaluator/dashboard";
    if (user.role === "ADMIN") return "/admin/dashboard";
    return "/";
  };

  return (
    <nav className="navbar">
      {/* Logo */}
      <div className="logo">
        <Link to="/">
          <img src="/images/logo.png" alt="EduCompete Logo" />
        </Link>
      </div>

      {/* Mobile Menu Icon */}
      <div className="menu-icon" onClick={() => setIsOpen(!isOpen)}>
        ☰
      </div>

      {/* Navigation Links */}
      <ul className={`nav-links ${isOpen ? "active" : ""}`}>
        <li><Link to="/" onClick={() => setIsOpen(false)}>Home</Link></li>
        <li><Link to="/leaderboard" onClick={() => setIsOpen(false)}>Leaderboard</Link></li>
        {isAuthenticated ? (
          <>
            <li>
              <Link to={getDashboardPath()} onClick={() => setIsOpen(false)}>
                Dashboard
              </Link>
            </li>
            <li>
              <span style={{ color: "#ffffff", marginRight: "10px" }}>
                {user?.name}
              </span>
            </li>
            <li>
              <button
                onClick={() => {
                  handleLogout();
                  setIsOpen(false);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#ffffff",
                  cursor: "pointer",
                  fontWeight: 500,
                  padding: 0,
                }}
              >
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li><Link to="/login" onClick={() => setIsOpen(false)}>Login</Link></li>
            <li><Link to="/register" onClick={() => setIsOpen(false)}>Sign Up</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
