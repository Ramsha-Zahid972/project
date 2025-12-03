import Team from "../models/Team.js";
import Evaluation from "../models/Evaluation.js";
import { calculateTeamAverageScore } from "./evaluationController.js";

// Get leaderboard
export const getLeaderboard = async (req, res) => {
  try {
    // Calculate/update average scores for all submitted teams
    const submittedTeams = await Team.find({ status: "submitted" });

    for (const team of submittedTeams) {
      await calculateTeamAverageScore(team._id);
    }

    // Get leaderboard sorted by average score
    const leaderboard = await Team.find({ status: "submitted" })
      .populate("teamLead", "name email")
      .populate("members", "name email")
      .select("teamName averageScore rank topic videoLink status")
      .sort({ averageScore: -1, createdAt: 1 });

    // Add evaluation count for each team
    const leaderboardWithDetails = await Promise.all(
      leaderboard.map(async (team) => {
        const evaluationCount = await Evaluation.countDocuments({ team: team._id });
        return {
          ...team.toObject(),
          evaluationCount,
        };
      })
    );

    res.status(200).json({
      leaderboard: leaderboardWithDetails,
      totalTeams: leaderboardWithDetails.length,
    });
  } catch (error) {
    console.error("Get leaderboard error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

