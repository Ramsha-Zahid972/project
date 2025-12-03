import mongoose from "mongoose";

const evaluationSchema = new mongoose.Schema(
  {
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    evaluator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    comments: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Ensure one evaluator can only evaluate a team once
evaluationSchema.index({ team: 1, evaluator: 1 }, { unique: true });

export default mongoose.model("Evaluation", evaluationSchema);

