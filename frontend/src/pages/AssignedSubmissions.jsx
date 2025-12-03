import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaClipboardList,
  FaFileAlt,
  FaUserCircle,
  FaSignOutAlt,
} from "react-icons/fa";
import "../styles/AssignedSubmissions.css";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import { useToast } from "../context/ToastContext";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const AssignedSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    const fetchAssigned = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return navigate("/signin");

        const res = await axios.get(`${API}/api/submissions?status=submitted`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const rows = (res.data.items || []).map((item) => ({
          id: item._id,
          teamName: item.team?.teamName || "Unknown Team",
          projectTitle: item.title || item.team?.projectTitle || "Untitled",
          submittedAt: item.submittedAt,
          status: item.status,
          score: item.evaluations?.[item.evaluations.length - 1]?.score,
        }));

        setSubmissions(rows);
        setError("");
      } catch (err) {
        const message =
          err.response?.data?.message || "Assigned submissions could not load";
        setError(message);
        addToast(message, "error");
      } finally {
        setLoading(false);
      }
    };
    fetchAssigned();
  }, [navigate, addToast]);

  const filtered = useMemo(() => {
    return submissions.filter((item) => {
      const matchesQuery =
        [item.teamName, item.projectTitle].join(" ").toLowerCase().includes(query.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ? true : (item.status || "").toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [submissions, query, statusFilter]);

  const handleView = (submissionId) => {
    navigate(submissionId ? `/evaluation/${submissionId}` : "/evaluation");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  const menu = [
    { label: "Dashboard", to: "/evaluator-dashboard", icon: <FaTachometerAlt /> },
    { label: "Assigned", to: "/assigned-submissions", icon: <FaClipboardList /> },
    { label: "Evaluation", to: "/evaluation", icon: <FaFileAlt /> },
    { label: "Profile", to: "/evaluator-profile", icon: <FaUserCircle /> },
    { type: "action", label: "Logout", icon: <FaSignOutAlt />, onClick: handleLogout },
  ];

  return (
    <DashboardLayout
      title="Assigned Submissions"
      subtitle="Use filters to find the next video to evaluate."
      menu={menu}
      accent="#2563eb"
      loading={loading}
      error={error}
    >
      <section className="dashboard-card">
        <div className="as-controls">
          <div className="as-search">
            <input
              type="text"
              placeholder="Search by team or project..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="as-filter">
            <label>Status:</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="submitted">Submitted</option>
              <option value="reviewed">Reviewed</option>
            </select>
          </div>
        </div>
      </section>

      <section className="dashboard-table">
        <table>
          <thead>
            <tr>
              <th>Team</th>
              <th>Project</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Score</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="6" className="as-empty">
                  No submissions found.
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id}>
                  <td>{s.teamName}</td>
                  <td>{s.projectTitle}</td>
                  <td>{s.submittedAt ? new Date(s.submittedAt).toLocaleDateString() : "-"}</td>
                  <td>
                    <span className={`as-badge ${String(s.status || "pending").toLowerCase()}`}>
                      {s.status || "Pending"}
                    </span>
                  </td>
                  <td>{typeof s.score === "number" ? s.score : "-"}</td>
                  <td>
                    <button className="as-btn" onClick={() => handleView(s.id)}>
                      Review
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  );
};

export default AssignedSubmissions;

