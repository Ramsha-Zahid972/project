import React from "react";
import "../styles/HelpCenter.css";
import { Link } from "react-router-dom";

const HelpCenter = () => {
  return (
    <div className="help-center-container">
      
      <header className="help-header">
        <h1>Help Center</h1>
        <p>Find answers, guides, and support for your account and platform.</p>
      </header>

      
      <section className="help-topics">
        <h2>Popular Topics</h2>
        <div className="topics-grid">
          <div className="topic-card">
            <h3>Account & Login</h3>
            <p>Learn how to create, manage, or recover your account.</p>
          </div>
          <div className="topic-card">
            <h3>Payments & Billing</h3>
            <p>Understand how billing works and manage your subscriptions.</p>
          </div>
          <div className="topic-card">
            <h3>Technical Support</h3>
            <p>Fix issues, troubleshoot errors, and get technical help.</p>
          </div>
          <div className="topic-card">
            <h3>Privacy & Security</h3>
            <p>Know how we protect your data and ensure your privacy.</p>
          </div>
        </div>
      </section>

     
      <section className="faq-section">
        <h2>Frequently Asked Questions</h2>

        <div className="faq">
          <h4>How do I reset my password?</h4>
          <p>
            You can reset your password from the login page using the “Forgot Password” option.
          </p>
        </div>

        <div className="faq">
          <h4>How can I contact support?</h4>
          <p>
            Go to the Contact page and fill out the support form. Our team will reply within 24 hours.
          </p>
        </div>

        <div className="faq">
          <h4>Can I update my email address?</h4>
          <p>
            Yes, go to your account settings and click on “Edit Profile”.
          </p>
        </div>
        <div className="faq">
          <h4>Still Need Help?</h4>
          <p>
            Contact our support team — we’re here 24/7.
          </p>
        </div>
        <div className="help-footer">
          <Link to="/contact" className="contact-btn">Contact Support</Link>
        </div>
        
      </section>
    </div>
  );
};

export default HelpCenter;
