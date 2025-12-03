import VideoSubmission from "../models/VideoSubmission.js";
import Submission from "../models/Submission.js";
import Team from "../models/Team.js";

// Submit video
export const submitVideo = async (req, res) => {
  try {
    if (req.role !== "Team") {
      return res.status(403).json({ message: "Only teams can submit videos" });
    }

    const teamId = req.user.teamId || req.user.id;
    const team = await Team.findById(teamId).select("teamName projectTitle");
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    const {
      teamName = team.teamName,
      topic,
      outcomes,
      description,
      videoLink,
    } = req.body;

    if (!topic || !videoLink || !description || !outcomes) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const videoPayload = {
      teamName,
      topic,
      outcomes,
      description,
      videoLink,
      submittedAt: new Date(),
      submissionStatus: "Submitted",
    };

    const video = await VideoSubmission.findOneAndUpdate(
      { teamName },
      videoPayload,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const title = topic || team.projectTitle || "Video Submission";

    let submission = await Submission.findOne({ team: teamId });
    if (!submission) {
      submission = new Submission({
        team: teamId,
        title,
        videoUrl: videoLink,
        status: "submitted",
        notes: description,
        submittedAt: new Date(),
      });
    } else {
      submission.title = title;
      submission.videoUrl = videoLink;
      submission.notes = description;
      submission.status = "submitted";
      submission.submittedAt = new Date();
    }

    await submission.save();

    res.status(201).json({
      message: "Video submitted successfully!",
      video,
      submission,
    });
  } catch (error) {
    res.status(500).json({ message: "Error submitting video", error: error.message });
  }
};

// Get all videos
export const getVideos = async (req, res) => {
  try {
    const videos = await VideoSubmission.find();
    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: "Error fetching videos", error });
  }
};

// Get submission status for logged-in team
export const getSubmissionStatus = async (req, res) => {
  try {
    const teamName = req.user.teamName; // JWT middleware se aayega
    const submission = await VideoSubmission.findOne({ teamName });

    if (!submission) {
      return res.status(404).json({ submissionStatus: "Pending" });
    }

   res.json({
  teamName: submission.teamName,
  topic: submission.topic,
  description: submission.description,
  outcomes: submission.outcomes,
  submissionStatus: submission.submissionStatus,
  videoLink: submission.videoLink,
  submittedAt: submission.submittedAt,
  });

  } catch (error) {
    res.status(500).json({ message: "Error fetching submission status", error });
  }
};