import express from "express";
import auth, { adminOnly } from "../middleware/authMiddleware.js";
import {
  getAllEvaluators,
  approveEvaluator,
  rejectEvaluator,
  getEvaluatorById,
  updateEvaluator,
  deleteEvaluator
} from "../controllers/manageEvaluatorController.js";

const router = express.Router();

router.get("/admin/manage-evaluators", auth, adminOnly, getAllEvaluators);
router.put("/admin/manage-evaluators/:id/approve", auth, adminOnly, approveEvaluator);
router.put("/admin/manage-evaluators/:id/reject", auth, adminOnly, rejectEvaluator);
router.get("/admin/manage-evaluators/:id", auth, adminOnly, getEvaluatorById);
router.put("/admin/manage-evaluators/:id", auth, adminOnly, updateEvaluator);
router.delete("/admin/manage-evaluators/:id", auth, adminOnly, deleteEvaluator);
export default router;
