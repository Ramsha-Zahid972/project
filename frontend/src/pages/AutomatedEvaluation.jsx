
import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/AutomatedEvaluation.css";

const AutomatedEvaluation = () => {
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/evaluations");
        setSubmissions(res.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="evaluation-container">
      <h1>Automated Evaluation</h1>
      <p className="subtitle">
        System automatically assigns 3 evaluators per submission with scoring out of 100.
      </p>

      <div className="evaluation-list">
        {submissions.map((item) => (
          <div key={item._id} className="evaluation-card">
            <h3>{item.participantName}</h3>
            <p>Evaluator Scores: {item.scores.join(", ")}</p>
            <p><b>Average Score:</b> {item.averageScore}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AutomatedEvaluation;
