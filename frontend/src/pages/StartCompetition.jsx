import React, { useState } from "react";
import "../styles/StartCompetition.css";

const StartCompetition = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    title: "",
    topic: "",
    outcomes: "",
    videoLink: "",
    description: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:5000/api/competition/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      setMessage(data.message || "Your submission has been received!");
      setFormData({
        name: "",
        email: "",
        title: "",
        topic: "",
        outcomes: "",
        videoLink: "",
        description: "",
      });
    } catch (err) {
      console.error(err);
      setMessage("Error submitting your entry. Please try again.");
    }
  };

  return (
    <div className="competition-wrapper">
      <div className="competition-container">
        <h1 className="competition-heading">Start Your Competition Submission</h1>
        <p className="competition-intro">
          Submit your 5-minute video content on a Computer Science topic.
          Make sure your submission highlights innovation and clear learning outcomes.
        </p>

        <form className="competition-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Team or Participant Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="title"
            placeholder="Video Title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="topic"
            placeholder="Topic"
            value={formData.topic}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="outcomes"
            placeholder="Learning Outcomes"
            value={formData.outcomes}
            onChange={handleChange}
            required
          />

          <input
            type="url"
            name="videoLink"
            placeholder="Video Link (YouTube or Drive)"
            value={formData.videoLink}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Description or Notes"
            rows="5"
            value={formData.description}
            onChange={handleChange}
          ></textarea>

          <button type="submit" className="submit-btn">
            Submit Video
          </button>
        </form>

        {message && <p className="submission-message">{message}</p>}
      </div>
    </div>
  );
};

export default StartCompetition;
