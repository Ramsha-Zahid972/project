import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
  name: { type: String, required: true },         // Your Name
  email: { type: String, required: true },        // Your Email
  feedbackText: { type: String, required: true }, // Your Feedback
  createdAt: { type: Date, default: Date.now },   // Timestamp
});

export default mongoose.model("Feedback", feedbackSchema);
