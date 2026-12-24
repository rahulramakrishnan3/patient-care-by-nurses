import { Router } from "express";
import {
  createPatient,
  deletePatient,
  getPatient,
  listPatients,
  updatePatient,
} from "../controllers/patientController.js";
import { protect, requireDoctor } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.route("/").get(listPatients).post(requireDoctor, createPatient);
router.get("/:patientId", getPatient);
router
  .route("/:patientId")
  .patch(requireDoctor, updatePatient)
  .delete(requireDoctor, deletePatient);

export default router;
