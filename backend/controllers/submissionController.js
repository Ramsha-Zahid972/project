import Joi from 'joi';
import Submission from '../models/Submission.js';

// ✅ Validation schema for evaluation
const evaluationSchema = Joi.object({
  score: Joi.number().min(0).max(100).required(),
  feedback: Joi.string().allow(''),
  notes: Joi.string().allow('')
});

// 🔹 Get single submission (Evaluation Form load karne ke liye)
export const getSubmission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await Submission.findById(id).populate("team");
    if (!item) return res.status(404).json({ message: "Submission not found" });
    res.json({ item });
  } catch (err) {
    next(err);
  }
};

// 🔹 Submit evaluation (NEW → push into evaluations array)
export const submitEvaluation = async (req, res, next) => {
  try {
    const { value, error } = evaluationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const { id } = req.params;
    const item = await Submission.findById(id);
    if (!item) return res.status(404).json({ message: "Submission not found" });

    // ✅ Push new evaluation entry
    item.evaluations.push({
      evaluator: req.user.id,   // from auth middleware
      score: value.score,
      feedback: value.feedback || '',
      notes: value.notes || ''
    });

    // ✅ Update submission status
    item.status = "reviewed";
    item.submittedAt = new Date();

    await item.save();

    res.json({ message: "Evaluation submitted successfully", item });
  } catch (err) {
    next(err);
  }
};

// 🔹 List submissions by status (dashboard ke liye)
export const listByStatus = async (req, res, next) => {
  try {
    const { status } = req.query; // e.g. ?status=reviewed
    const filter = {};
    if (status) filter.status = status;

    const items = await Submission.find(filter)
      .populate("team")
      .populate("evaluations.evaluator", "name email") // ✅ show evaluator info
      .sort({ createdAt: -1 });

    res.json({ items });
  } catch (err) {
    next(err);
  }
};

// 🔹 Get all evaluations for a submission (history/detail view)
export const getEvaluations = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await Submission.findById(id)
      .populate("evaluations.evaluator", "name email");

    if (!item) return res.status(404).json({ message: "Submission not found" });

    res.json({ evaluations: item.evaluations });
  } catch (err) {
    next(err);
  }
};
