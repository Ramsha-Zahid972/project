import Feedback from "../models/Feedback.js";

// ✅ Submit feedback
export const submitFeedback = async (req, res) => {
  try {
    const { name, email, feedbackText } = req.body;

    const newFeedback = new Feedback({ name, email, feedbackText });
    await newFeedback.save();

    res.status(201).json({ message: "Feedback submitted successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Error submitting feedback", error });
  }
};

// ✅ Get all feedbacks (optional for admin)
export const getAllFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: "Error fetching feedback", error });
  }
};
