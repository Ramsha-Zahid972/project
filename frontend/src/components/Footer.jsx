import React from "react";
import { Link } from "react-router-dom";
import { FaFacebook, FaTwitter, FaLinkedin, FaYoutube } from "react-icons/fa";
import "../styles/Footer.css"; 

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        
        
        <div className="footer-section">
          <h2 className="footer-logo">EduCompete</h2>
          <p className="footer-text">
            A comprehensive platform for managing video content competitions,
            evaluations, and real-time feedback.
          </p>
        </div>

        
        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/features">Features</Link></li>
            <li><Link to="/howitworks">How it Works</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/feedback">Feedback</Link></li>
          </ul>
        </div>

        
        <div className="footer-section">
          <h3>Support</h3>
          <ul>
            <li><Link to="/faq">FAQs</Link></li>
            <li><Link to="/help">Help Center</Link></li>
          </ul>
        </div>

       
        <div className="footer-section">
          <h3>Follow Us</h3>
          <div className="footer-socials">
          <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
          <a href="https://www.twitter.com" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
          <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
          <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer"><FaYoutube /></a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} EduCompete. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
