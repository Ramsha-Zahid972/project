import Evaluation from "../models/Evaluation.js";
import Team from "../models/Team.js";
import User from "../models/User.js";
import { createEvaluationSchema } from "../utils/validators.js";

// Submit evaluation
export const submitEvaluation = async (req, res) => {
  try {
    if (req.user.role !== "EVALUATOR") {
      return res.status(403).json({ message: "Only evaluators can submit evaluations" });
    }

    if (!req.user.isApproved) {
      return res.status(403).json({ message: "Your evaluator account is pending approval" });
    }

    const { teamId } = req.params;

    // Validate input
    const { error, value } = createEvaluationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { score, comments } = value;

    // Check if team exists
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Check if evaluator is assigned to this team
    const isAssigned = team.assignedEvaluators.some(
      (evalId) => evalId.toString() === req.userId.toString()
    );
    if (!isAssigned) {
      return res.status(403).json({ message: "You are not assigned to evaluate this team" });
    }

    // Check if evaluation already exists
    const existingEvaluation = await Evaluation.findOne({
      team: teamId,
      evaluator: req.userId,
    });

    if (existingEvaluation) {
      // Update existing evaluation
      existingEvaluation.score = score;
      existingEvaluation.comments = comments;
      await existingEvaluation.save();
    } else {
      // Create new evaluation
      const evaluation = new Evaluation({
        team: teamId,
        evaluator: req.userId,
        score,
        comments,
      });
      await evaluation.save();
    }

    // Calculate and update team's average score
    await calculateTeamAverageScore(teamId);

    res.status(200).json({
      message: "Evaluation submitted successfully",
    });
  } catch (error) {
    console.error("Submit evaluation error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get evaluations for a team
export const getTeamEvaluations = async (req, res) => {
  try {
    const { teamId } = req.params;

    // Check if team exists
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Check access: Team members, admin, or assigned evaluator
    const isTeamLead = team.teamLead?.toString() === req.userId.toString();
    const isMember = team.members?.some((m) => m.toString() === req.userId.toString()) || false;
    const isAdmin = req.user.role === "ADMIN";
    const isAssignedEvaluator = team.assignedEvaluators?.some(
      (e) => e.toString() === req.userId.toString()
    ) || false;

    if (!isTeamLead && !isMember && !isAdmin && !isAssignedEvaluator) {
      return res.status(403).json({ message: "Access denied" });
    }

    const evaluations = await Evaluation.find({ team: teamId })
      .populate("evaluator", "name email qualification experience")
      .sort({ createdAt: -1 });

    res.status(200).json({
      evaluations,
      averageScore: team.averageScore,
    });
  } catch (error) {
    console.error("Get team evaluations error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get evaluations by evaluator
export const getEvaluatorEvaluations = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if requesting own evaluations or admin
    if (req.userId.toString() !== id.toString() && req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const evaluations = await Evaluation.find({ evaluator: id })
      .populate("team", "teamName topic videoLink status")
      .sort({ createdAt: -1 });

    res.status(200).json({ evaluations });
  } catch (error) {
    console.error("Get evaluator evaluations error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Helper function to calculate team average score
export const calculateTeamAverageScore = async (teamId) => {
  try {
    const evaluations = await Evaluation.find({ team: teamId });
    
    if (evaluations.length === 0) {
      await Team.findByIdAndUpdate(teamId, { averageScore: 0 });
      return 0;
    }

    const totalScore = evaluations.reduce((sum, evaluation) => sum + evaluation.score, 0);
    const averageScore = totalScore / evaluations.length;

    await Team.findByIdAndUpdate(teamId, { averageScore: averageScore.toFixed(2) });

    return averageScore;
  } catch (error) {
    console.error("Calculate average score error:", error);
    return 0;
  }
};

