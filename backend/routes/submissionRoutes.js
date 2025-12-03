import { Router } from 'express';
import auth from"../middleware/authMiddleware.js";
import {
  getSubmission,
  submitEvaluation,
  listByStatus,
  getEvaluations
} from '../controllers/submissionController.js';

const router = Router();

// 🔹 Ek specific submission fetch karo (Evaluation Form load karne ke liye)
router.get('/:id', auth, getSubmission);

// 🔹 Evaluation submit karo (score + feedback save karne ke liye)
router.post('/:id/evaluate', auth, submitEvaluation);

// 🔹 Status ke hisaab se list karo (dashboard ke liye)
router.get('/', auth, listByStatus);

// 🔹 Ek submission ke saare evaluations fetch karo (history/detail view)
router.get('/api/submissions:id', auth, getEvaluations);

export default router;
