import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Create axios instance
const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  resetPassword: (data) => api.post("/auth/reset-password", data),
};

// Team API
export const teamAPI = {
  createTeam: (data) => api.post("/teams", data),
  getTeams: () => api.get("/teams"),
  getTeam: (id) => api.get(`/teams/${id}`),
  updateTeam: (id, data) => api.put(`/teams/${id}`, data),
  submitTeam: (id, data) => api.put(`/teams/${id}/submit`, data),
  inviteMember: (id, data) => api.post(`/teams/${id}/invite`, data),
};

// Evaluator API
export const evaluatorAPI = {
  getAllEvaluators: () => api.get("/evaluators"),
  approveEvaluator: (id) => api.put(`/evaluators/${id}/approve`),
  getAssignedTeams: () => api.get("/evaluators/assigned-teams"),
};

// Evaluation API
export const evaluationAPI = {
  submitEvaluation: (teamId, data) => api.post(`/evaluations/${teamId}`, data),
  getTeamEvaluations: (teamId) => api.get(`/evaluations/team/${teamId}`),
  getEvaluatorEvaluations: (id) => api.get(`/evaluations/evaluator/${id}`),
};

// Chat API
export const chatAPI = {
  sendMessage: (data) => api.post("/chats", data),
  getTeamChats: (teamId) => api.get(`/chats/team/${teamId}`),
  getAdminChats: () => api.get("/chats/admin"),
};

// Leaderboard API
export const leaderboardAPI = {
  getLeaderboard: () => api.get("/leaderboard"),
};

// Admin API
export const adminAPI = {
  assignEvaluators: () => api.post("/admin/assign-evaluators"),
  publishResults: () => api.post("/admin/publish-results"),
  getDashboardStats: () => api.get("/admin/dashboard"),
};

export default api;
