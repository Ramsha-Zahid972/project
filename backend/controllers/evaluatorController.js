import User from "../models/User.js";
import Team from "../models/Team.js";
import { sendEvaluatorApprovalEmail } from "../utils/emailService.js";

// Get all evaluators (Admin only)
export const getAllEvaluators = async (req, res) => {
  try {
    const evaluators = await User.find({ role: "EVALUATOR" })
      .select("-password -resetToken -resetTokenExpiry")
      .sort({ createdAt: -1 });

    res.status(200).json({ evaluators });
  } catch (error) {
    console.error("Get all evaluators error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Approve evaluator (Admin only)
export const approveEvaluator = async (req, res) => {
  try {
    const { id } = req.params;

    const evaluator = await User.findById(id);
    if (!evaluator) {
      return res.status(404).json({ message: "Evaluator not found" });
    }

    if (evaluator.role !== "EVALUATOR") {
      return res.status(400).json({ message: "User is not an evaluator" });
    }

    if (evaluator.isApproved) {
      return res.status(400).json({ message: "Evaluator is already approved" });
    }

    evaluator.isApproved = true;
    await evaluator.save();

    // Send approval email
    await sendEvaluatorApprovalEmail(evaluator.email, evaluator.name);

    res.status(200).json({
      message: "Evaluator approved successfully",
      evaluator: {
        _id: evaluator._id,
        name: evaluator.name,
        email: evaluator.email,
        isApproved: evaluator.isApproved,
      },
    });
  } catch (error) {
    console.error("Approve evaluator error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get assigned teams for evaluator
export const getAssignedTeams = async (req, res) => {
  try {
    if (req.user.role !== "EVALUATOR") {
      return res.status(403).json({ message: "Only evaluators can access this" });
    }

    if (!req.user.isApproved) {
      return res.status(403).json({ message: "Your evaluator account is pending approval" });
    }

    // Find teams where this evaluator is assigned
    const teams = await Team.find({
      assignedEvaluators: req.userId,
    })
      .populate("teamLead", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ teams });
  } catch (error) {
    console.error("Get assigned teams error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
