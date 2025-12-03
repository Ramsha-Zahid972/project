import express from "express";
import { submitVideo, getVideos, getSubmissionStatus } from "../controllers/videoController.js";
import  auth  from "../middleware/authMiddleware.js"; 

const router = express.Router();


router.post("/submit", auth, submitVideo);
router.get("/all", auth, getVideos);
router.get("/status", auth, getSubmissionStatus); 

export default router;
