import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
  {
    teamName: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    teamLead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    videoLink: {
      type: String,
      trim: true,
    },
    topic: {
      type: String,
      trim: true,
    },
    learningOutcomes: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["draft", "submitted"],
      default: "draft",
    },
    submissionDeadline: {
      type: Date,
    },
    // Assigned evaluators (exactly 3)
    assignedEvaluators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    // Average score from evaluations
    averageScore: {
      type: Number,
      default: 0,
    },
    // Final ranking
    rank: {
      type: Number,
    },
  },
  { timestamps: true }
);

// Ensure max 5 total members (teamLead + members)
teamSchema.pre("save", function (next) {
  const totalMembers = 1 + (this.members?.length || 0); // teamLead + members
  if (totalMembers > 5) {
    return next(new Error("Team cannot have more than 5 members total"));
  }
  next();
});

export default mongoose.model("Team", teamSchema);
