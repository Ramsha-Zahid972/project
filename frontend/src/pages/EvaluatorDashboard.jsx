import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaFileAlt,
  FaHistory,
  FaUserCircle,
  FaSignOutAlt,
} from "react-icons/fa";
import axios from "axios";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import { useToast } from "../context/ToastContext";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const EvaluatorDashboard = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [assignedCount, setAssignedCount] = useState(0);
  const [evaluatedCount, setEvaluatedCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [nextSubmissionId, setNextSubmissionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/signin");
          return;
        }
        const res = await axios.get(`${API}/api/submissions`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const items = res.data.items || [];

        const assigned = items.filter((s) => s.status === "assigned").length;
        const reviewed = items.filter((s) => s.status === "reviewed").length;
        const pendingItems = items.filter((s) => s.status === "submitted");

        setAssignedCount(assigned);
        setEvaluatedCount(reviewed);
        setPendingCount(pendingItems.length);
        setNextSubmissionId(pendingItems[0]?._id || items[0]?._id || null);
        setError("");
      } catch (err) {
        const message =
          err.response?.data?.message || "Unable to load dashboard data.";
        setError(message);
        addToast(message, "error");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [navigate, addToast]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  const handleOpenForm = () => {
    navigate(nextSubmissionId ? `/evaluation/${nextSubmissionId}` : "/evaluation");
  };

  const menu = useMemo(
    () => [
      { label: "Dashboard", to: "/evaluator-dashboard", icon: <FaTachometerAlt /> },
      {
        label: "Evaluation",
        to: nextSubmissionId ? `/evaluation/${nextSubmissionId}` : "/evaluation",
        icon: <FaFileAlt />,
        badge: pendingCount || undefined,
      },
      { label: "History", to: "/evaluator-history", icon: <FaHistory /> },
      { label: "Profile", to: "/evaluator-profile", icon: <FaUserCircle /> },
      { type: "action", label: "Logout", icon: <FaSignOutAlt />, onClick: handleLogout },
    ],
    [nextSubmissionId, pendingCount]
  );

  return (
    <DashboardLayout
      title="Evaluator Command Center"
      subtitle="Score smart, share insights, keep the competition fair."
      menu={menu}
      accent="#2563eb"
      loading={loading}
      error={error}
      actions={
        <button
          className="dashboard-action-btn"
          onClick={handleOpenForm}
          disabled={!nextSubmissionId}
        >
          {nextSubmissionId ? "Review Next Submission" : "No Pending Reviews"}
        </button>
      }
    >
      <section className="dashboard-shell__cards">
        <div className="dashboard-card">
          <h3>Assigned</h3>
          <strong>{assignedCount}</strong>
          <p>Waiting in your queue</p>
        </div>
        <div className="dashboard-card">
          <h3>Completed</h3>
          <strong>{evaluatedCount}</strong>
          <p>Evaluations submitted</p>
        </div>
        <div className="dashboard-card">
          <h3>Pending</h3>
          <strong>{pendingCount}</strong>
          <p>Requires quick attention</p>
        </div>
      </section>
    </DashboardLayout>
  );
};

export default EvaluatorDashboard;
