import express from "express";
import { getLeaderboard } from "../controllers/leaderboardController.js";

const router = express.Router();

// GET /leaderboard - Get leaderboard (public)
router.get("/", getLeaderboard);

export default router;

