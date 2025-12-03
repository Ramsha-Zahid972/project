import express from "express";
import auth, { evaluatorOnly } from "../middleware/authMiddleware.js";
import {
  submitEvaluation,
  getTeamEvaluations,
  getEvaluatorEvaluations,
} from "../controllers/evaluationController.js";

const router = express.Router();

// All routes require authentication
router.use(auth);

// POST /evaluations/:teamId - Submit evaluation (Evaluator only)
router.post("/:teamId", evaluatorOnly, submitEvaluation);

// GET /evaluations/team/:teamId - Get evaluations for a team
router.get("/team/:teamId", getTeamEvaluations);

// GET /evaluations/evaluator/:id - Get evaluations by evaluator
router.get("/evaluator/:id", getEvaluatorEvaluations);

export default router;

