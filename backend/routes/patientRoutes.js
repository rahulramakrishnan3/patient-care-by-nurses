import { Router } from "express";
import {
  createPatient,
  getPatient,
  listPatients,
} from "../controllers/patientController.js";
import { protect, requireDoctor } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.route("/").get(listPatients).post(requireDoctor, createPatient);
router.get("/:patientId", getPatient);

export default router;
