import Team from "../models/Team.js";
import User from "../models/User.js";
import Evaluation from "../models/Evaluation.js";
import { calculateTeamAverageScore } from "./evaluationController.js";

// Auto-assign evaluators to teams (exactly 3 per team)
export const assignEvaluators = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin access only" });
    }

    // Get all approved evaluators
    const evaluators = await User.find({
      role: "EVALUATOR",
      isApproved: true,
    }).select("_id name email");

    if (evaluators.length < 3) {
      return res.status(400).json({
        message: "Need at least 3 approved evaluators to assign",
        availableEvaluators: evaluators.length,
      });
    }

    // Get all teams that need evaluators
    const teams = await Team.find({
      $or: [
        { assignedEvaluators: { $exists: false } },
        { assignedEvaluators: { $size: 0 } },
        { $expr: { $lt: [{ $size: "$assignedEvaluators" }, 3] } },
      ],
    });

    if (teams.length === 0) {
      return res.status(200).json({ message: "All teams already have evaluators assigned" });
    }

    const assignmentResults = [];

    for (const team of teams) {
      // Get evaluators not already assigned to this team
      const availableEvaluators = evaluators.filter(
        (evaluator) => !team.assignedEvaluators.includes(evaluator._id)
      );

      // If team already has some evaluators, only assign up to 3 total
      const needed = 3 - team.assignedEvaluators.length;
      const toAssign = availableEvaluators.slice(0, needed);

      if (toAssign.length > 0) {
        team.assignedEvaluators.push(...toAssign.map((e) => e._id));
        await team.save();

        assignmentResults.push({
          teamId: team._id,
          teamName: team.teamName,
          assignedEvaluators: toAssign.map((e) => ({ _id: e._id, name: e.name, email: e.email })),
          totalAssigned: team.assignedEvaluators.length,
        });
      }
    }

    res.status(200).json({
      message: "Evaluators assigned successfully",
      assignments: assignmentResults,
      totalTeamsProcessed: assignmentResults.length,
    });
  } catch (error) {
    console.error("Assign evaluators error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Publish results (calculate rankings and lock submissions)
export const publishResults = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin access only" });
    }

    // Calculate average scores for all teams
    const teams = await Team.find({ status: "submitted" });

    for (const team of teams) {
      await calculateTeamAverageScore(team._id);
    }

    // Refresh teams with updated scores
    const teamsWithScores = await Team.find({ status: "submitted" })
      .sort({ averageScore: -1 })
      .select("teamName averageScore");

    // Assign ranks
    let rank = 1;
    for (const team of teamsWithScores) {
      await Team.findByIdAndUpdate(team._id, { rank });
      rank++;
    }

    // Get final leaderboard
    const leaderboard = await Team.find({ status: "submitted", rank: { $exists: true } })
      .populate("teamLead", "name email")
      .select("teamName averageScore rank")
      .sort({ rank: 1 });

    res.status(200).json({
      message: "Results published successfully",
      leaderboard,
      totalTeams: leaderboard.length,
    });
  } catch (error) {
    console.error("Publish results error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get admin dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin access only" });
    }

    const totalTeams = await Team.countDocuments();
    const submittedTeams = await Team.countDocuments({ status: "submitted" });
    const draftTeams = await Team.countDocuments({ status: "draft" });
    const totalEvaluators = await User.countDocuments({ role: "EVALUATOR" });
    const approvedEvaluators = await User.countDocuments({ role: "EVALUATOR", isApproved: true });
    const pendingEvaluators = await User.countDocuments({ role: "EVALUATOR", isApproved: false });
    const totalEvaluations = await Evaluation.countDocuments();
    const teamsWithEvaluators = await Team.countDocuments({
      assignedEvaluators: { $size: 3 },
    });

    res.status(200).json({
      teams: {
        total: totalTeams,
        submitted: submittedTeams,
        draft: draftTeams,
      },
      evaluators: {
        total: totalEvaluators,
        approved: approvedEvaluators,
        pending: pendingEvaluators,
      },
      evaluations: {
        total: totalEvaluations,
      },
      assignments: {
        teamsWithFullEvaluators: teamsWithEvaluators,
      },
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
