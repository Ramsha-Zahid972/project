import express from "express";
import {submitFeedback, getAllFeedback}  from "../controllers/feedbackController.js";

const router = express.Router();

// ✅ POST: Submit feedback
router.post("/submit", submitFeedback);

// ✅ GET: View all feedbacks (admin only)
router.get("/all", getAllFeedback);

export default router;
