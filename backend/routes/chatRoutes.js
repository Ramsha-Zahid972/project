import express from "express";
import auth, { adminOnly } from "../middleware/authMiddleware.js";
import {
  sendMessage,
  getTeamChats,
  getAdminChats,
} from "../controllers/chatController.js";

const router = express.Router();

// All routes require authentication
router.use(auth);

// POST /chats - Send message
router.post("/", sendMessage);

// GET /chats/team/:teamId - Get chats for a team
router.get("/team/:teamId", getTeamChats);

// GET /chats/admin - Get all chats for admin
router.get("/admin", adminOnly, getAdminChats);

export default router;

