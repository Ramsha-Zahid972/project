import express from "express";
import Team from "../models/Team.js";

const router = express.Router();

// GET /api/evaluator/dashboard
// Fetch stats for evaluator dashboard
router.get("/evaluator-dashboard", async (req, res) => {
  try {
    const totalTeams = await Team.countDocuments();
    const submittedTeams = await Team.countDocuments({ projectSubmitted: true });

  res.status(200).json({
  assigned: totalTeams,
  completed: submittedTeams,
});

  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;
