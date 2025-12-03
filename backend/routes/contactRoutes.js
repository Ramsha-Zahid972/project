import express from "express";
const router = express.Router();

router.post("/", (req, res) => {
  res.send("Contact form submitted");
});

export default router;   
