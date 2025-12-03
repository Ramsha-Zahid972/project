import React from "react";
import { Users, Video, Star, Award } from "lucide-react";
import { Link } from "react-router-dom";
import "../styles/HowItWorks.css";

const HowItWorks = () => {
  return (
    <section className="howitworks">
      <h2 className="section-title">How It Works</h2>
      <div className="steps">
         <Link to="/register-team"  className="step-card">
           <Users className="step-icon" />
          <h3 className="step-title">Team Registration</h3>
          <p className="step-text">
             Teams of 1-5 members can register with designated team leads and complete project details.
             </p>
        </Link>

           <Link to="/videosubmission"  className="step-card">
          <Video className="step-icon" />
          <h3 className="step-title">Video Submission</h3>
          <p className="step-text">
            Submit video links with topics, learning outcomes, and descriptions until deadline.
          </p>
            </Link>
             <Link to="/automated-evaluation" className="step-card">
               <Star className="step-icon" />
          <h3 className="step-title">Automated Evaluation</h3>
          <p className="step-text">
            System automatically assigns 3 evaluators per submission with scoring out of 100.
          </p>
             </Link>

         <Link to="/feedback" className="step-card">
           <Award className="step-icon" />
          <h3 className="step-title">Real-time Feedback</h3>
          <p className="step-text">
            Teams receive scores, feedback, and recognition for their efforts.
          </p>
         </Link>
      </div>

      
      <div className="cta-section">
        <h2 className="cta-title">Ready to Start Learning?</h2>
        <p className="cta-text">
          Join EduCompete today and unlock your potential.
        </p>
        <Link to="/Register" className="cta-button">
          Sign Up Now
        </Link>
      </div>
    </section>
  );
};

export default HowItWorks;
