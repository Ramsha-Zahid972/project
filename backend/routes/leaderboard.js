import express from "express";
const router = express.Router();

const sampleLeaders = [
  { teamName: "Team Alpha", score: 95, submissions: 3 },
  { teamName: "Beta Coders", score: 88, submissions: 1 },
  { teamName: "Gamma Ninjas", score: 75, submissions: 2 },
];

router.get("/", (req, res) => {
  res.json(sampleLeaders);
});

export default router;
