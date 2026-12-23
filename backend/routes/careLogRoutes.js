import { Router } from "express";
import {
  createCareLog,
  listCareLogs,
} from "../controllers/careLogController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.route("/").get(listCareLogs).post(createCareLog);

export default router;
