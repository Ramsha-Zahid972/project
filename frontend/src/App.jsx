import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Auth pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// Team pages
import TeamDashboard from "./pages/team/Dashboard";
import TeamProfile from "./pages/team/TeamProfile";
import CreateTeam from "./pages/team/CreateTeam";
import UpdateTeam from "./pages/team/UpdateTeam";
import VideoSubmission from "./pages/team/VideoSubmission";
import ManageMembers from "./pages/team/ManageMembers";

// Evaluator pages
import EvaluatorDashboard from "./pages/evaluator/Dashboard";
import EvaluateTeam from "./pages/evaluator/EvaluateTeam";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import ManageEvaluators from "./pages/admin/ManageEvaluators";
import ManageTeams from "./pages/admin/ManageTeams";

// Public pages
import Leaderboard from "./pages/Leaderboard";
import Chat from "./pages/Chat";
import Home from "./pages/Home";

function App() {
  const { isAuthenticated, user, loading } = useAuth();

  // Show loading while checking auth
  if (loading) {
    return (
      <div style={{ 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        minHeight: "100vh",
        background: "linear-gradient(to bottom right, #e3f2fd, #bbdefb)"
      }}>
        <div style={{
          width: "48px",
          height: "48px",
          border: "4px solid rgba(37, 99, 235, 0.2)",
          borderTopColor: "#2563eb",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite"
        }}></div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Component to handle root route redirection
  const HomeRoute = () => {
    if (isAuthenticated && user) {
      // Redirect based on role
      if (user.role === "ADMIN") {
        return <Navigate to="/admin/dashboard" replace />;
      } else if (user.role === "EVALUATOR") {
        return <Navigate to="/evaluator/dashboard" replace />;
      } else if (user.role === "TEAM_LEAD" || user.role === "TEAM_MEMBER") {
        return <Navigate to="/dashboard" replace />;
      }
    }
    // Show home page if not authenticated
    return (
      <>
        <Navbar />
        <Home />
        <Footer />
      </>
    );
  };

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomeRoute />} />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
        />
        <Route
          path="/register-team"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
        />
        <Route
          path="/register-evaluator"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
        />
        <Route
          path="/register-admin"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/leaderboard"
          element={
            isAuthenticated ? (
              <Leaderboard />
            ) : (
              <>
                <Navbar />
                <Leaderboard />
                <Footer />
              </>
            )
          }
        />

        {/* Protected Routes - Team */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["TEAM_LEAD", "TEAM_MEMBER"]}>
              <TeamDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team"
          element={
            <ProtectedRoute allowedRoles={["TEAM_LEAD", "TEAM_MEMBER"]}>
              <TeamProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/create"
          element={
            <ProtectedRoute allowedRoles={["TEAM_LEAD"]}>
              <CreateTeam />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/update"
          element={
            <ProtectedRoute allowedRoles={["TEAM_LEAD"]}>
              <UpdateTeam />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/video"
          element={
            <ProtectedRoute allowedRoles={["TEAM_LEAD"]}>
              <VideoSubmission />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/members"
          element={
            <ProtectedRoute allowedRoles={["TEAM_LEAD"]}>
              <ManageMembers />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Evaluator */}
        <Route
          path="/evaluator/dashboard"
          element={
            <ProtectedRoute allowedRoles={["EVALUATOR"]}>
              <EvaluatorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/evaluator/evaluate/:teamId"
          element={
            <ProtectedRoute allowedRoles={["EVALUATOR"]}>
              <EvaluateTeam />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Admin */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/evaluators"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <ManageEvaluators />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/teams"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <ManageTeams />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Chat */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
