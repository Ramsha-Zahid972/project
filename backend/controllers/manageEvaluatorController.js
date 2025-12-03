import Evaluator from "../models/Evaluator.js";

// Get all evaluators
export const getAllEvaluators = async (req, res) => {
  try {
    const evaluators = await Evaluator.find().select("-password -__v");
    return res.status(200).json(evaluators);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error" });
  }
};

// Approve evaluator
export const approveEvaluator = async (req, res) => {
  try {
    const evaluator = await Evaluator.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    ).select("-password -__v");

    if (!evaluator) return res.status(404).json({ message: "Evaluator not found" });
    return res.status(200).json(evaluator);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error" });
  }
};

// Reject evaluator
export const rejectEvaluator = async (req, res) => {
  try {
    const evaluator = await Evaluator.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    ).select("-password -__v");

    if (!evaluator) return res.status(404).json({ message: "Evaluator not found" });
    return res.status(200).json(evaluator);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error" });
  }
};

// View single evaluator
export const getEvaluatorById = async (req, res) => {
  try {
    const evaluator = await Evaluator.findById(req.params.id).select("-password -__v");
    if (!evaluator) return res.status(404).json({ message: "Evaluator not found" });
    return res.status(200).json(evaluator);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error" });
  }
};

// Edit evaluator profile
export const updateEvaluator = async (req, res) => {
  try {
    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.email) updates.email = String(req.body.email).toLowerCase().trim();
    if (req.body.phone) updates.phone = req.body.phone;

    const evaluator = await Evaluator.findByIdAndUpdate(req.params.id, updates, { new: true })
      .select("-password -__v");

    if (!evaluator) return res.status(404).json({ message: "Evaluator not found" });
    return res.status(200).json(evaluator);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error" });
  }
};

// Delete evaluator
export const deleteEvaluator = async (req, res) => {
  try {
    const evaluator = await Evaluator.findByIdAndDelete(req.params.id);

    if (!evaluator) {
      return res.status(404).json({ message: "Evaluator not found" });
    }

    return res.status(200).json({ message: "Evaluator deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error" });
  }
};
