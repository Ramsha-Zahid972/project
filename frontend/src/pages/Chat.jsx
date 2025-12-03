import { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { chatAPI, teamAPI } from "../services/api";
import { useToast } from "../context/ToastContext";
import "../styles/Chatbox.css";
import "../styles/TeamDashboard.css";
import "../styles/EvaluatorDashboard.css";
import "../styles/AdminDashboard.css";

const Chat = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [message, setMessage] = useState("");
  const [adminId, setAdminId] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user?.role === "ADMIN") {
      fetchAdminChats();
      const interval = setInterval(fetchAdminChats, 5000);
      return () => clearInterval(interval);
    } else {
      fetchTeam();
    }
  }, [user]);

  useEffect(() => {
    if (team && user?.role !== "ADMIN") {
      fetchTeamChats();
      const interval = setInterval(fetchTeamChats, 5000);
      return () => clearInterval(interval);
    }
  }, [team]);

  useEffect(() => {
    scrollToBottom();
  }, [chats]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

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
        
        // Find admin from existing chats
        if (userTeam._id) {
          try {
            const chatResponse = await chatAPI.getTeamChats(userTeam._id);
            const existingChats = chatResponse.data.chats || [];
            if (existingChats.length > 0) {
              const adminChat = existingChats.find((c) => c.receiver?.role === "ADMIN" || c.sender?.role === "ADMIN");
              if (adminChat) {
                setAdminId(adminChat.receiver?.role === "ADMIN" ? adminChat.receiver._id : adminChat.sender._id);
              }
            }
          } catch (error) {
            console.error("Error fetching chats:", error);
          }
        }
      }
    } catch (error) {
      addToast("Failed to load team", "error");
    } finally {
      setFetching(false);
    }
  };

  const fetchTeamChats = async () => {
    if (!team) return;
    try {
      const response = await chatAPI.getTeamChats(team._id);
      const chats = response.data.chats || [];
      setChats(chats);
      
      // Extract admin ID from chats if not set
      if (!adminId && chats.length > 0) {
        const adminChat = chats.find((c) => c.receiver?.role === "ADMIN" || c.sender?.role === "ADMIN");
        if (adminChat) {
          setAdminId(adminChat.receiver?.role === "ADMIN" ? adminChat.receiver._id : adminChat.sender._id);
        }
      }
    } catch (error) {
      console.error("Failed to load chats:", error);
    }
  };

  const fetchAdminChats = async () => {
    try {
      const response = await chatAPI.getAdminChats();
      setChats(response.data.chats || []);
    } catch (error) {
      addToast("Failed to load chats", "error");
    } finally {
      setFetching(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    try {
      let receiverId = null;
      
      if (user?.role === "ADMIN") {
        // Admin needs to select a team to message
        // Use the first team from existing chats, or extract from teamId
        if (chats.length > 0) {
          const firstChat = chats[0];
          // Find the non-admin user (team member)
          receiverId = firstChat.sender?.role === "ADMIN" ? firstChat.receiver._id : firstChat.sender._id;
        } else {
          addToast("Please start a conversation with a team first", "error");
          return;
        }
      } else {
        // Team member - need admin ID
        if (!adminId && chats.length > 0) {
          // Extract admin from existing chats
          const adminChat = chats.find((c) => c.receiver?.role === "ADMIN" || c.sender?.role === "ADMIN");
          if (adminChat) {
            setAdminId(adminChat.receiver?.role === "ADMIN" ? adminChat.receiver._id : adminChat.sender._id);
            receiverId = adminChat.receiver?.role === "ADMIN" ? adminChat.receiver._id : adminChat.sender._id;
          } else {
            addToast("Admin not found. Please contact support.", "error");
            return;
          }
        } else if (!adminId) {
          addToast("Admin not found. Please wait for admin to respond.", "error");
          return;
        } else {
          receiverId = adminId;
        }
      }

      await chatAPI.sendMessage({
        receiver: receiverId,
        message: message.trim(),
      });
      
      setMessage("");
      if (user?.role === "ADMIN") {
        fetchAdminChats();
      } else {
        fetchTeamChats();
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to send message";
      addToast(errorMsg, "error");
      
      // If error says admin not found, try to extract from error or chats
      if (errorMsg.includes("admin") && !adminId && chats.length > 0) {
        const adminChat = chats.find((c) => c.receiver?.role === "ADMIN" || c.sender?.role === "ADMIN");
        if (adminChat) {
          setAdminId(adminChat.receiver?.role === "ADMIN" ? adminChat.receiver._id : adminChat.sender._id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Determine which sidebar to show based on user role
  const renderSidebar = () => {
    if (!isAuthenticated || !user) return null;

    const isTeam = user.role === "TEAM_LEAD" || user.role === "TEAM_MEMBER";
    const isEvaluator = user.role === "EVALUATOR";
    const isAdmin = user.role === "ADMIN";

    if (isTeam) {
      return (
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
              <i className="fas fa-home"></i> Dashboard
            </Link>
            <Link
              to="/team"
              className={`nav-item ${location.pathname === "/team" ? "active" : ""}`}
            >
              <i className="fas fa-users"></i> Team Profile
            </Link>
            {user?.role === "TEAM_LEAD" && (
              <>
                <Link
                  to="/team/video"
                  className={`nav-item ${location.pathname === "/team/video" ? "active" : ""}`}
                >
                  <i className="fas fa-video"></i> Video Submission
                </Link>
                <Link
                  to="/team/members"
                  className={`nav-item ${location.pathname === "/team/members" ? "active" : ""}`}
                >
                  <i className="fas fa-user-plus"></i> Manage Members
                </Link>
              </>
            )}
            <Link
              to="/leaderboard"
              className={`nav-item ${location.pathname === "/leaderboard" ? "active" : ""}`}
            >
              <i className="fas fa-trophy"></i> Leaderboard
            </Link>
            <Link
              to="/chat"
              className={`nav-item ${location.pathname === "/chat" ? "active" : ""}`}
            >
              <i className="fas fa-comments"></i> Chat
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
      );
    }

    if (isEvaluator) {
      return (
        <div className="evaluator-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <div style={{ padding: "0 30px 15px", fontSize: "0.9rem", color: "#666" }}>
            <div style={{ fontWeight: "600", marginBottom: "5px" }}>{user?.name}</div>
            <div style={{ fontSize: "0.8rem" }}>Evaluator</div>
          </div>
          <nav className="sidebar-nav">
            <Link
              to="/evaluator/dashboard"
              className={`nav-item ${location.pathname === "/evaluator/dashboard" ? "active" : ""}`}
            >
              <i className="fas fa-home"></i> Dashboard
            </Link>
            <Link
              to="/leaderboard"
              className={`nav-item ${location.pathname === "/leaderboard" ? "active" : ""}`}
            >
              <i className="fas fa-trophy"></i> Leaderboard
            </Link>
            <Link
              to="/chat"
              className={`nav-item ${location.pathname === "/chat" ? "active" : ""}`}
            >
              <i className="fas fa-comments"></i> Chat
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
      );
    }

    if (isAdmin) {
      return (
        <div className="sidebar">
          <div className="sidebar-header">EduCompete</div>
          <div style={{ padding: "0 30px 15px", fontSize: "0.9rem", color: "#666" }}>
            <div style={{ fontWeight: "600", marginBottom: "5px" }}>{user?.name}</div>
            <div style={{ fontSize: "0.8rem" }}>Admin</div>
          </div>
          <nav className="sidebar-nav">
            <Link
              to="/admin/dashboard"
              className={`nav-item ${location.pathname === "/admin/dashboard" ? "active" : ""}`}
            >
              <i className="fas fa-home"></i> Dashboard
            </Link>
            <Link
              to="/admin/teams"
              className={`nav-item ${location.pathname === "/admin/teams" ? "active" : ""}`}
            >
              <i className="fas fa-users"></i> Teams
            </Link>
            <Link
              to="/admin/evaluators"
              className={`nav-item ${location.pathname === "/admin/evaluators" ? "active" : ""}`}
            >
              <i className="fas fa-user-check"></i> Evaluators
            </Link>
            <Link
              to="/leaderboard"
              className={`nav-item ${location.pathname === "/leaderboard" ? "active" : ""}`}
            >
              <i className="fas fa-trophy"></i> Leaderboard
            </Link>
            <Link
              to="/chat"
              className={`nav-item ${location.pathname === "/chat" ? "active" : ""}`}
            >
              <i className="fas fa-comments"></i> Chat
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
      );
    }

    return null;
  };

  if (fetching) {
    if (isAuthenticated && user) {
      const layoutClass = user.role === "ADMIN" 
        ? "dashboard-wrapper" 
        : user.role === "EVALUATOR" 
        ? "evaluator-page-layout" 
        : "team-page-layout";

      return (
        <div className={layoutClass}>
          {renderSidebar()}
          <div className="dashboard-content">
            <div style={{ textAlign: "center", padding: "40px" }}>
              <div className="spinner" style={{ margin: "0 auto" }}></div>
              <p>Loading...</p>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="team-page-layout">
        <div className="team-sidebar">
          <div className="sidebar-header">EduCompete</div>
          <nav className="sidebar-nav">
            <Link to="/login" className="nav-item">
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

  const content = (
    <div className="dashboard-content" style={{ display: "flex", flexDirection: "column", height: "100%", padding: "30px 40px" }}>
      <h2 className="page-title" style={{ marginBottom: "20px", flexShrink: 0 }}>Chat Support</h2>
      <div className="chatbox" style={{ width: "100%", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <div className="chatbox-header">
          <span>{user?.role === "ADMIN" ? "Admin Chat" : `Team Chat - ${team?.teamName || ""}`}</span>
        </div>
        <div className="chatbox-messages">
          {chats.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
              <p>No messages yet. Start a conversation!</p>
              {user?.role !== "ADMIN" && !adminId && (
                <p style={{ fontSize: "12px", marginTop: "10px", color: "#999" }}>
                  Note: Admin will be automatically assigned when they respond.
                </p>
              )}
            </div>
          ) : (
            chats.map((chat) => {
              const isSender =
                chat.sender._id === user?._id ||
                chat.sender._id?.toString() === user?._id?.toString();
              return (
                <div
                  key={chat._id}
                  className={`chat-message ${isSender ? "user" : "bot"}`}
                  style={{
                    marginLeft: isSender ? "auto" : "0",
                    marginRight: isSender ? "0" : "auto",
                    textAlign: isSender ? "right" : "left",
                    maxWidth: "70%",
                  }}
                >
                  {!isSender && (
                    <p style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
                      {chat.sender.name}
                    </p>
                  )}
                  <p style={{ margin: 0 }}>{chat.message}</p>
                  <p style={{ fontSize: "11px", marginTop: "4px", opacity: 0.7 }}>
                    {new Date(chat.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="chatbox-input">
          <form onSubmit={handleSendMessage} style={{ display: "flex", width: "100%" }}>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              style={{ flex: 1, padding: "10px", border: "none", outline: "none" }}
              disabled={user?.role !== "ADMIN" && !adminId}
            />
            <button
              type="submit"
              disabled={loading || (user?.role !== "ADMIN" && !adminId)}
              style={{
                padding: "10px 20px",
                background: "#2563eb",
                color: "white",
                border: "none",
                cursor: loading || (user?.role !== "ADMIN" && !adminId) ? "not-allowed" : "pointer",
                opacity: loading || (user?.role !== "ADMIN" && !adminId) ? 0.5 : 1,
              }}
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  // If authenticated, show with sidebar
  if (isAuthenticated && user) {
    const layoutClass = user.role === "ADMIN" 
      ? "dashboard-wrapper" 
      : user.role === "EVALUATOR" 
      ? "evaluator-page-layout" 
      : "team-page-layout";

    return (
      <div className={layoutClass}>
        {renderSidebar()}
        {content}
      </div>
    );
  }

  // Not authenticated - shouldn't happen since it's protected, but fallback
  return (
    <div className="team-page-layout">
      <div className="team-sidebar">
        <div className="sidebar-header">EduCompete</div>
        <nav className="sidebar-nav">
          <Link to="/login" className="nav-item">
            <i className="fas fa-arrow-left"></i> Back to Login
          </Link>
        </nav>
      </div>
      {content}
    </div>
  );
};

export default Chat;
