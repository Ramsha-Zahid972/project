import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Home.css";
import Introduction from "../components/Introduction";
import Features from "../components/Features";

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return "/login";
    if (user.role === "TEAM_LEAD" || user.role === "TEAM_MEMBER") return "/dashboard";
    if (user.role === "EVALUATOR") return "/evaluator/dashboard";
    if (user.role === "ADMIN") return "/admin/dashboard";
    return "/";
  };

  return (
    <>
      <section className="home hero-section">
        <div className="hero-overlay">
          <div className="hero-content">
            <h1>
              Automate Your <span className="highlight">Content Competition</span>
            </h1>
            <p>
              Streamline video submission, evaluation, and feedback for Computer Science 
              content competitions.
            </p>

            <div className="hero-buttons">
              {isAuthenticated ? (
                <>
                  <Link to={getDashboardPath()} className="btn primary">
                    Go to Dashboard
                  </Link>
                  <Link to="/leaderboard" className="btn secondary">
                    View Leaderboard
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register-team?role=TEAM_LEAD" className="btn primary">
                    Register as Team
                  </Link>
                  <Link to="/register-evaluator?role=EVALUATOR" className="btn secondary">
                    Register as Evaluator
                  </Link>
                  <Link to="/register-admin?role=ADMIN" className="btn tertiary">
                    Register as Admin
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Introduction />

      <section className="features-section">
        <Features />
      </section>
    </>
  );
};

export default Home;
