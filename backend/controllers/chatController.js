import Chat from "../models/Chat.js";
import User from "../models/User.js";
import Team from "../models/Team.js";
import { createChatSchema } from "../utils/validators.js";

// Send message
export const sendMessage = async (req, res) => {
  try {
    // Validate input
    const { error, value } = createChatSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { receiver, message } = value;

    // Check if receiver exists
    const receiverUser = await User.findById(receiver);
    if (!receiverUser) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    // Validate chat: Team ↔ Admin only
    const senderRole = req.user.role;
    const receiverRole = receiverUser.role;

    // Team members can only message admin
    if ((senderRole === "TEAM_LEAD" || senderRole === "TEAM_MEMBER") && receiverRole !== "ADMIN") {
      return res.status(403).json({ message: "Teams can only message admins" });
    }

    // Admin can only message teams
    if (senderRole === "ADMIN" && receiverRole !== "TEAM_LEAD" && receiverRole !== "TEAM_MEMBER") {
      return res.status(403).json({ message: "Admins can only message teams" });
    }

    // Get teamId if sender is team member
    let teamId = null;
    if (senderRole === "TEAM_LEAD" || senderRole === "TEAM_MEMBER") {
      const senderUser = await User.findById(req.userId);
      teamId = senderUser.teamId;
    } else if (receiverRole === "TEAM_LEAD" || receiverRole === "TEAM_MEMBER") {
      teamId = receiverUser.teamId;
    }

    // Create chat message
    const chat = new Chat({
      sender: req.userId,
      receiver,
      message,
      teamId,
    });

    await chat.save();

    // Populate sender and receiver info
    await chat.populate("sender", "name email role");
    await chat.populate("receiver", "name email role");

    res.status(201).json({
      message: "Message sent successfully",
      chat,
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get chats for a team
export const getTeamChats = async (req, res) => {
  try {
    const { teamId } = req.params;

    // Check if team exists
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Check access: Team members or admin
    const isTeamLead = team.teamLead.toString() === req.userId.toString();
    const isMember = team.members.some((m) => m.toString() === req.userId.toString());
    const isAdmin = req.user.role === "ADMIN";

    if (!isTeamLead && !isMember && !isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Get all chats for this team
    const chats = await Chat.find({ teamId })
      .populate("sender", "name email role")
      .populate("receiver", "name email role")
      .sort({ timestamp: 1 });

    res.status(200).json({ chats });
  } catch (error) {
    console.error("Get team chats error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all chats for admin
export const getAdminChats = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin access only" });
    }

    // Get all chats where admin is sender or receiver
    const chats = await Chat.find({
      $or: [{ sender: req.userId }, { receiver: req.userId }],
    })
      .populate("sender", "name email role")
      .populate("receiver", "name email role")
      .populate("teamId", "teamName")
      .sort({ timestamp: -1 });

    res.status(200).json({ chats });
  } catch (error) {
    console.error("Get admin chats error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

