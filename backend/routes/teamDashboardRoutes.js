import express from "express";
import Team from "../models/Team.js";
import auth from "../middleware/authMiddleware.js";    // Team model import karein
// *Note: Aapko Evaluation aur Submission models bhi chahiye hongay*

const router = express.Router();

// GET Team Dashboard Data (Self Access)
// Route: GET /api/team/dashboard
router.get("/team-dashboard", auth, async (req, res) => {
  try {
    // 1. Authorization Check: Ensure only the 'Team' role can access
    if (req.role !== "Team") {
      return res.status(403).json({ message: "Forbidden: Teams only" });
    }

    // 2. Get Team ID from the authenticated token (safer and better practice)
    const teamId = req.user._id || req.user.id; 

    // 3. Database se zaroori data fetch karein
    const team = await Team.findById(teamId).select('teamName projectTitle');
    
    if (!team) {
        return res.status(404).json({ message: "Team not found" });
    }

    // *Fake/Dummy Database lookups for demonstration*
    // Real code mein, aapko Submission, Evaluation, aur Leaderboard models se data fetch karna hoga.
    const projectSubmitted = team.submissionId ? true : false; // Agar submission ID hai toh submitted hai
    const evaluationStatus = team.isEvaluated ? "Completed" : "Pending";
    const leaderboardRank = team.rank || null; // Rank field model mein hona chahiye
    const latestFeedback = team.latestFeedbackText || null;

    const dashboardData = {
      teamName: team.teamName,
      projectTitle: team.projectTitle,
      projectSubmitted: projectSubmitted,
      evaluationStatus: evaluationStatus,
      leaderboardRank: leaderboardRank,
      latestFeedback: latestFeedback,
    };

    res.status(200).json(dashboardData);
  } catch (error) {
    console.error("Error fetching team dashboard:", error);
    // Token is not valid error yahan bhi catch ho sakta hai
    res.status(500).json({ message: "Failed to fetch dashboard data" });
  }
});

// *Note: Purana route (router.get("/team/dashboard/:teamId")) ab zaroori nahi hai*
// kyunki hum team ID token se le rahe hain.

export default router;