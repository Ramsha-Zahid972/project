import React from "react";
import { Link } from "react-router-dom";
import { Users, Video, Star, Award, Trophy } from "lucide-react";
import "../styles/Features.css";

const Features = () => {
  return (
    <section className="features-section">
      <h2 className="section-title">Everything You Need for Content Competitions</h2>
      <p className="section-subtitle">
        Comprehensive platform for managing video content evaluations
      </p>

      <div className="features-grid">
        <Link to="/register-team" className="feature-card">
          <div className="icon-wrapper">
            <Users size={36} color="#0056d6" />
          </div>
          <h3 className="feature-title">Team Registration</h3>
          <p className="feature-text">
            Teams of 1-5 members can register with designated team leads and complete project details.
          </p>
        </Link>

        <Link to="/videosubmission" className="feature-card">
          <div className="icon-wrapper">
            <Video size={36} color="#0056d6" />
          </div>
          <h3 className="feature-title">Video Submissions</h3>
          <p className="feature-text">
            Submit video links with topics, learning outcomes, and descriptions until deadline.
          </p>
        </Link>

        <Link to="/automated-evaluation"  className="feature-card">
          <Star size={36} color="#0056d6"  className="icon-wrapper"/>
            <h3 className="feature-title">Automated Evaluation</h3>
               <p className="feature-text">
            System automatically assigns 3 evaluators per submission with scoring out of 100.
          </p>
        </Link>

        <Link to="/feedback" className="feature-card">
          <div className="icon-wrapper">
            <Award size={36} color="#0056d6" />
          </div>
          <h3 className="feature-title">Real-time Feedback</h3>
          <p className="feature-text">
            Teams receive scores, feedback, and recognition for their efforts.
          </p>
        </Link>
        
       
        <Link to="/leaderboard" className="feature-card">

          <div className="icon-wrapper">
            <Trophy size={36} color="#0056d6" />
          </div>
          <h3 className="feature-title">Live Leaderboard</h3>
          <p className="feature-text">
            Track progress with real-time rankings based on average evaluator scores.
          </p>
       
       </Link>
      
      </div>
       </section>
  );
};

export default Features;
