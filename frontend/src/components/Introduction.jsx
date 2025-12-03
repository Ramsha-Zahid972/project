import React from "react";
import "../styles/Introduction.css";

const Introduction = () => {
  return (
    <section  id="introduction" className="intro">
      <div className="intro-content">
        <h2>Why Choose EduCompete?</h2>
        <p>
          EduCompete is designed to help students and professionals 
          grow their knowledge, compete with peers, and achieve 
          their dream careers with structured learning paths.
        </p>
      </div>
     <div className="intro-image">
  <img src="/images/intro-students.png" alt="EduCompete Intro" />
</div>
    </section>
  );
};

export default Introduction;
