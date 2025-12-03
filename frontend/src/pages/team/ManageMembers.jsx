import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { teamAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import "../../styles/TeamDashboard.css";

const ManageMembers = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [inviteForm, setInviteForm] = useState({ email: "", name: "" });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const { addToast } = useToast();

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      const response = await teamAPI.getTeams();
      const teams = response.data.teams || [];
      if (teams.length > 0) {
        const userTeam = teams.find(
          (t) =>
            t.teamLead?._id === user?._id ||
            t.members?.some((m) => m._id === user?._id)
        ) || teams[0];
        setTeam(userTeam);
      }
    } catch (error) {
      addToast("Failed to load team data", "error");
    } finally {
      setFetching(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!team) return;

    setLoading(true);
    setError("");

    try {
      await teamAPI.inviteMember(team._id, inviteForm);
      addToast("Member invited successfully!", "success");
      setInviteForm({ email: "", name: "" });
      fetchTeam();
    } catch (error) {
      const message = error.response?.data?.message || "Failed to invite member";
      setError(message);
      addToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="team-page-layout">
        <div className="team-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/dashboard" className="nav-item">
              <i className="fas fa-arrow-left"></i> Back
            </Link>
          </nav>
        </div>
        <div className="dashboard-content">
          <div style={{ textAlign: "center", padding: "40px" }}>
            <div className="spinner" style={{ margin: "0 auto" }}></div>
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="team-page-layout">
        <div className="team-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/dashboard" className="nav-item">
              <i className="fas fa-arrow-left"></i> Back
            </Link>
          </nav>
        </div>
        <div className="dashboard-content">
          <div className="text-center py-12">
            <p style={{ color: "#666" }}>No team found</p>
          </div>
        </div>
      </div>
    );
  }

  const maxMembers = 5;
  const currentMembers = (team.members?.length || 0) + 1;
  const canAddMore = currentMembers < maxMembers;

  return (
    <div className="team-page-layout">
      <div className="team-sidebar">
        <div className="sidebar-header">EduCompete</div>
        <div style={{ padding: "0 30px 15px", fontSize: "0.9rem", color: "#666" }}>
          <div style={{ fontWeight: "600", marginBottom: "5px" }}>{user?.name}</div>
          <div style={{ fontSize: "0.8rem", textTransform: "capitalize" }}>{user?.role?.replace("_", " ")}</div>
        </div>
        <nav className="sidebar-nav">
          <Link
            to="/dashboard"
            className={`nav-item ${location.pathname === "/dashboard" ? "active" : ""}`}
          >
            <i className="fas fa-arrow-left"></i> Back
          </Link>
          <div className="logout-link">
            <button
              onClick={() => { logout(); navigate("/"); }}
              className="nav-item"
              style={{
                background: "none",
                border: "none",
                width: "100%",
                textAlign: "left",
                cursor: "pointer",
                color: "#ef4444",
              }}
            >
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          </div>
        </nav>
      </div>

      <div className="dashboard-content">
        <h2 className="page-title">Manage Team Members</h2>
        {error && (
          <div style={{ padding: "12px", borderRadius: "8px", marginBottom: "18px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #f87171" }}>
            {error}
          </div>
        )}

        {/* Current Members */}
        <div className="overview-section">
          <h3 className="section-title">
            Team Members ({currentMembers}/{maxMembers})
          </h3>
          <div className="profile-card">
            {/* Team Lead */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "15px",
                background: "#eff6ff",
                borderRadius: "8px",
                marginBottom: "15px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "#2563eb",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                  }}
                >
                  TL
                </div>
                <div>
                  <p style={{ fontWeight: "600", margin: 0 }}>Team Lead</p>
                  <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
                    {team.teamLead?.name || "N/A"}
                  </p>
                </div>
              </div>
              <span
                style={{
                  padding: "4px 12px",
                  background: "#2563eb",
                  color: "white",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              >
                Lead
              </span>
            </div>

            {/* Members */}
            {team.members?.map((member, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                  padding: "15px",
                  background: "#f9fafb",
                  borderRadius: "8px",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "#e5e7eb",
                    color: "#374151",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                  }}
                >
                  {member.name?.charAt(0).toUpperCase() || "M"}
                </div>
                <div>
                  <p style={{ fontWeight: "600", margin: 0 }}>{member.name || "Member"}</p>
                  <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
                    {member.email || ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invite Member */}
        {canAddMore && (
          <div className="overview-section">
            <h3 className="section-title">Invite Team Member</h3>
            <div className="video-form">
              <form onSubmit={handleInvite}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                  <div>
                    <label>Name</label>
                    <input
                      type="text"
                      name="name"
                      value={inviteForm.name}
                      onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label>Email</label>
                    <input
                      type="email"
                      name="email"
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="submit-btn" disabled={loading} style={{ marginTop: "20px" }}>
                  {loading ? "Inviting..." : "Send Invitation"}
                </button>
              </form>
            </div>
          </div>
        )}

        {!canAddMore && (
          <div
            style={{
              background: "#fef3c7",
              border: "1px solid #fbbf24",
              borderRadius: "8px",
              padding: "15px",
              marginTop: "20px",
            }}
          >
            <p style={{ fontSize: "14px", color: "#92400e", margin: 0 }}>
              Team is full. Maximum {maxMembers} members allowed (including team lead).
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageMembers;
