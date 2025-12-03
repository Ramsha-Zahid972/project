import express from "express";
import auth, { adminOnly, evaluatorOnly } from "../middleware/authMiddleware.js";
import {
  getAllEvaluators,
  approveEvaluator,
  getAssignedTeams,
} from "../controllers/evaluatorController.js";

const router = express.Router();

// All routes require authentication
router.use(auth);

// GET /evaluators - Get all evaluators (Admin only)
router.get("/", adminOnly, getAllEvaluators);

// PUT /evaluators/:id/approve - Approve evaluator (Admin only)
router.put("/:id/approve", adminOnly, approveEvaluator);

// GET /evaluators/assigned-teams - Get assigned teams (Evaluator only)
router.get("/assigned-teams", evaluatorOnly, getAssignedTeams);

export default router;
