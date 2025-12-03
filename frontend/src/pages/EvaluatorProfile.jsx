import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FaTachometerAlt,
  FaFileAlt,
  FaHistory,
  FaUserCircle,
  FaSignOutAlt,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import { useToast } from "../context/ToastContext";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const EvaluatorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return navigate("/signin");

        const res = await axios.get(`${API}/api/evaluator/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProfile(res.data);
        setError("");
      } catch (err) {
        const message = err.response?.data?.message || "Error fetching profile";
        setError(message);
        addToast(message, "error");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate, addToast]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin");
  };

  const menu = useMemo(
    () => [
      { label: "Dashboard", to: "/evaluator-dashboard", icon: <FaTachometerAlt /> },
      { label: "Evaluation", to: "/evaluation", icon: <FaFileAlt /> },
      { label: "History", to: "/evaluator-history", icon: <FaHistory /> },
      { label: "Profile", to: "/evaluator-profile", icon: <FaUserCircle /> },
      { type: "action", label: "Logout", icon: <FaSignOutAlt />, onClick: handleLogout },
    ],
    []
  );

  return (
    <DashboardLayout
      title="Evaluator Profile"
      subtitle="Keep your records up to date for seamless scoring."
      menu={menu}
      accent="#2563eb"
      loading={loading}
      error={error}
    >
      {profile ? (
        <section className="dashboard-card">
          <h3>Personal Details</h3>
          <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
            <p>
              <strong>Name:</strong> {profile.name}
            </p>
            <p>
              <strong>Email:</strong> {profile.email}
            </p>
            <p>
              <strong>Role:</strong> {profile.role || "Evaluator"}
            </p>
          </div>
        </section>
      ) : (
        <p>No profile data available.</p>
      )}
    </DashboardLayout>
  );
};

export default EvaluatorProfile;
