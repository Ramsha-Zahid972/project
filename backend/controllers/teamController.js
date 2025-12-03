import bcrypt from "bcryptjs";
import Team from "../models/Team.js";
import User from "../models/User.js";
import crypto from "crypto";
import { sendTeamInvitationEmail } from "../utils/emailService.js";
import {
  createTeamSchema,
  updateTeamSchema,
  submitTeamSchema,
  inviteMemberSchema,
} from "../utils/validators.js";

// Create team (Team Lead only)
export const createTeam = async (req, res) => {
  try {
    if (req.user.role !== "TEAM_LEAD") {
      return res.status(403).json({ message: "Only team leads can create teams" });
    }

    // Check if user already has a team
    const existingTeam = await Team.findOne({ teamLead: req.userId });
    if (existingTeam) {
      return res.status(400).json({ message: "You already have a team" });
    }

    // Validate input
    const { error, value } = createTeamSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { teamName } = value;

    // Check if team name exists
    const teamNameExists = await Team.findOne({ teamName });
    if (teamNameExists) {
      return res.status(400).json({ message: "Team name already taken" });
    }

    // Create team
    const team = new Team({
      teamName,
      teamLead: req.userId,
      members: [],
      status: "draft",
    });

    await team.save();

    // Update user's teamId
    await User.findByIdAndUpdate(req.userId, { teamId: team._id });

    res.status(201).json({
      message: "Team created successfully",
      team,
    });
  } catch (error) {
    console.error("Create team error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get team by ID
export const getTeam = async (req, res) => {
  try {
    const { id } = req.params;

    const team = await Team.findById(id)
      .populate("teamLead", "name email")
      .populate("members", "name email")
      .populate("assignedEvaluators", "name email");

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Check access: Team lead, members, admin, or assigned evaluator
    const isTeamLead = team.teamLead?._id?.toString() === req.userId.toString();
    const isMember = team.members?.some((m) => m._id?.toString() === req.userId.toString()) || false;
    const isAdmin = req.user.role === "ADMIN";
    const isAssignedEvaluator = team.assignedEvaluators?.some(
      (e) => e._id?.toString() === req.userId.toString()
    ) || false;

    if (!isTeamLead && !isMember && !isAdmin && !isAssignedEvaluator) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({ team });
  } catch (error) {
    console.error("Get team error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all teams (Admin only, or user's own team)
export const getAllTeams = async (req, res) => {
  try {
    if (req.user.role === "ADMIN") {
      // Admin sees all teams
      const teams = await Team.find()
        .populate("teamLead", "name email")
        .populate("members", "name email")
        .populate("assignedEvaluators", "name email")
        .sort({ createdAt: -1 });

      return res.status(200).json({ teams });
    } else {
      // Users see only their team
      const user = await User.findById(req.userId);
      if (!user.teamId) {
        return res.status(200).json({ teams: [] });
      }

      const team = await Team.findById(user.teamId)
        .populate("teamLead", "name email")
        .populate("members", "name email")
        .populate("assignedEvaluators", "name email");

      return res.status(200).json({ teams: team ? [team] : [] });
    }
  } catch (error) {
    console.error("Get all teams error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update team (Team Lead only)
export const updateTeam = async (req, res) => {
  try {
    const { id } = req.params;

    const team = await Team.findById(id);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Check if user is team lead
    if (team.teamLead.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Only team lead can update team" });
    }

    // Validate input
    const { error, value } = updateTeamSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Update team
    Object.assign(team, value);
    await team.save();

    res.status(200).json({
      message: "Team updated successfully",
      team,
    });
  } catch (error) {
    console.error("Update team error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Submit team (change status to submitted)
export const submitTeam = async (req, res) => {
  try {
    const { id } = req.params;

    const team = await Team.findById(id);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Check if user is team lead
    if (team.teamLead.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Only team lead can submit team" });
    }

    // Validate submission data
    const { error, value } = submitTeamSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Check deadline
    if (team.submissionDeadline && new Date() > team.submissionDeadline) {
      return res.status(400).json({ message: "Submission deadline has passed" });
    }

    // Update team with submission data
    Object.assign(team, value);
    team.status = "submitted";
    await team.save();

    res.status(200).json({
      message: "Team submitted successfully",
      team,
    });
  } catch (error) {
    console.error("Submit team error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Invite team member
export const inviteMember = async (req, res) => {
  try {
    const { id } = req.params;

    const team = await Team.findById(id);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Check if user is team lead
    if (team.teamLead.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Only team lead can invite members" });
    }

    // Check team size (max 5 total including lead)
    if (team.members.length >= 4) {
      return res.status(400).json({ message: "Team is full (max 5 members including lead)" });
    }

    // Validate input
    const { error, value } = inviteMemberSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { email, name } = value;

    // Check if user already exists
    let user = await User.findOne({ email: email.toLowerCase().trim() });

    if (user) {
      // User exists - check if already in a team
      if (user.teamId) {
        return res.status(400).json({ message: "User is already in a team" });
      }
      // Update user role and team
      user.role = "TEAM_MEMBER";
      user.teamId = team._id;
      await user.save();
    } else {
      // Create new user with temporary password
      const tempPassword = crypto.randomBytes(8).toString("hex");
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      user = new User({
        name,
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: "TEAM_MEMBER",
        teamId: team._id,
      });
      await user.save();

      // Send invitation email with temporary password
      const invitationToken = crypto.randomBytes(32).toString("hex");
      await sendTeamInvitationEmail(email, team.teamName, invitationToken);
    }

    // Add to team members
    if (!team.members.includes(user._id)) {
      team.members.push(user._id);
      await team.save();
    }

    res.status(200).json({
      message: "Member invited successfully",
      member: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Invite member error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
