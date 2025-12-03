import express from "express";
import auth, { teamLeadOnly } from "../middleware/authMiddleware.js";
import {
  createTeam,
  getTeam,
  getAllTeams,
  updateTeam,
  submitTeam,
  inviteMember,
} from "../controllers/teamController.js";

const router = express.Router();

// All routes require authentication
router.use(auth);

// POST /teams - Create team (Team Lead only)
router.post("/", teamLeadOnly, createTeam);

// GET /teams - Get all teams (Admin sees all, users see their own)
router.get("/", getAllTeams);

// GET /teams/:id - Get team by ID
router.get("/:id", getTeam);

// PUT /teams/:id - Update team (Team Lead only)
router.put("/:id", teamLeadOnly, updateTeam);

// PUT /teams/:id/submit - Submit team (Team Lead only)
router.put("/:id/submit", teamLeadOnly, submitTeam);

// POST /teams/:id/invite - Invite team member (Team Lead only)
router.post("/:id/invite", teamLeadOnly, inviteMember);

export default router;
