import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ["TEAM_LEAD", "TEAM_MEMBER", "EVALUATOR", "ADMIN"],
      required: true,
    },
    // Fields for evaluators
    address: {
      type: String,
      trim: true,
    },
    qualification: {
      type: String,
      trim: true,
    },
    experience: {
      type: String,
      trim: true,
    },
    // For team members - reference to their team
    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
    },
    // For evaluators - approval status
    isApproved: {
      type: Boolean,
      default: false,
    },
    // Password reset fields
    resetToken: String,
    resetTokenExpiry: Date,
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
