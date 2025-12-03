import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUserCircle,
  FaVideo,
  FaFileAlt,
  FaCommentDots,
  FaTrophy,
  FaPoll,
  FaSignOutAlt,
} from "react-icons/fa";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import { useToast } from "../context/ToastContext";

function TeamDashboard() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { addToast } = useToast();
  const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return navigate("/signin");

        const res = await axios.get(`${API}/api/teams/all`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setTeams(res.data || []);
        setError("");
      } catch (err) {
        const message =
          err.response?.data?.message || "Unable to load team overview.";
        setError(message);
        addToast(message, "error");
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/signin");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [API, navigate, addToast]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/signin");
  };

  const submittedCount = teams.filter((t) => t.submissionStatus === "Submitted").length;
  const pendingCount = teams.filter((t) => t.submissionStatus !== "Submitted").length;
  const assignedCount = teams.filter((t) => t.evaluatorAssigned && t.evaluatorAssigned !== "Not Assigned").length;

  const menu = useMemo(
    () => [
      { label: "Dashboard", to: "/team-dashboard", icon: <FaTachometerAlt /> },
      { label: "Profile", to: "/team-profile", icon: <FaUserCircle /> },
      { label: "Video Submission", to: "/videosubmission", icon: <FaVideo /> },
      { label: "Submission Status", to: "/submission-status", icon: <FaFileAlt /> },
      { label: "Feedback", to: "/feedback", icon: <FaCommentDots /> },
      { label: "Leaderboard", to: "/leaderboard", icon: <FaTrophy /> },
      { label: "Results", to: "/team/results", icon: <FaPoll /> },
      { type: "action", label: "Logout", icon: <FaSignOutAlt />, onClick: handleLogout },
    ],
    []
  );

  return (
    <DashboardLayout
      title="Team Dashboard"
      subtitle="Track submissions, feedback, and overall progress."
      menu={menu}
      accent="#0ea5e9"
      loading={loading}
      error={error}
      actions={
        <button
          className="dashboard-action-btn"
          onClick={() => navigate("/videosubmission")}
        >
          Submit New Video
        </button>
      }
    >
      <section className="dashboard-shell__cards">
        <div className="dashboard-card">
          <h3>Participating Teams</h3>
          <strong>{teams.length}</strong>
          <p>Active in the competition</p>
        </div>
        <div className="dashboard-card">
          <h3>Evaluators Assigned</h3>
          <strong>{assignedCount}</strong>
          <p>Teams guided by mentors</p>
        </div>
        <div className="dashboard-card">
          <h3>Projects Submitted</h3>
          <strong>{submittedCount}</strong>
          <p>Ready for evaluation</p>
        </div>
        <div className="dashboard-card">
          <h3>Pending Submissions</h3>
          <strong>{pendingCount}</strong>
          <p>Still drafting entries</p>
        </div>
      </section>

      <section className="dashboard-table">
        <h3>All Teams Overview</h3>
        <table>
          <thead>
            <tr>
              <th>Team</th>
              <th>Leader</th>
              <th>Project Title</th>
              <th>Status</th>
              <th>Evaluator</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => (
              <tr key={team._id}>
                <td>{team.teamName}</td>
                <td>{team.teamLeader}</td>
                <td>{team.projectTitle || "TBD"}</td>
                <td>
                  <span
                    className={`dashboard-chip ${
                      team.submissionStatus === "Submitted" ? "success" : "pending"
                    }`}
                  >
                    {team.submissionStatus || "Pending"}
                  </span>
                </td>
                <td>{team.evaluatorAssigned || "Not Assigned"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  );
}

export default TeamDashboard;
