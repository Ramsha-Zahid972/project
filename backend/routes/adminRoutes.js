import express from "express";
import auth, { adminOnly } from "../middleware/authMiddleware.js";
import {
  assignEvaluators,
  publishResults,
  getDashboardStats,
} from "../controllers/adminController.js";

const router = express.Router();

// All routes require authentication and admin role
router.use(auth);
router.use(adminOnly);

// POST /admin/assign-evaluators - Auto-assign evaluators to teams
router.post("/assign-evaluators", assignEvaluators);

// POST /admin/publish-results - Publish results and calculate rankings
router.post("/publish-results", publishResults);

// GET /admin/dashboard - Get admin dashboard stats
router.get("/dashboard", getDashboardStats);

export default router;
