import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    teamName: { type: String, required: true },
    topic: { type: String, required: true },
    outcomes: { type: String, required: true },
    description: { type: String, required: true },
    videoLink: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now },
    submissionStatus: { type: String, default: "Submitted" },

  }
);

export default mongoose.model("VideoSubmission", videoSchema);
