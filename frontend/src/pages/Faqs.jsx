import React, { useState } from "react";
import "../styles/Faqs.css";

const Faqs = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const faqs = [
    {
      question: "How do I register for the competition?",
      answer: "You can register by visiting the registration page, filling in your team details, and submitting the form.",
    },
    {
      question: "Can I change my team members later?",
      answer: "Yes, team members can be updated before the final submission deadline.",
    },
    {
      question: "Where do I upload my video?",
      answer: "You can upload your video link through the Video Submission page after logging in.",
    },
    {
      question: "How are the videos evaluated?",
      answer: "Each video is assigned to 3 evaluators, and scores are averaged for the leaderboard.",
    },
    {
      question: "How can I reset my password?",
      answer: "Click on the 'Forgot Password' option on the login page and follow the instructions.",
    },
  ];

  const toggleFaq = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="faqs">
      <h2 className="faq-title">Frequently Asked Questions</h2>
      <div className="faq-container">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className={`faq-item ${activeIndex === index ? "active" : ""}`}
            onClick={() => toggleFaq(index)}
          >
            <div className="faq-question">
              <h3>{faq.question}</h3>
              <span>{activeIndex === index ? "−" : "+"}</span>
            </div>
            {activeIndex === index && <p className="faq-answer">{faq.answer}</p>}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Faqs;
