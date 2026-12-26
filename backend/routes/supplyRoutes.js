import { Router } from "express";
import {
  createSupplyRequest,
  decideSupplyRequest,
  listPatientSupplyRequests,
  listSupplies,
  listSupplyRequests,
} from "../controllers/supplyController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.get("/catalog", listSupplies);
router.route("/requests").get(listSupplyRequests).post(createSupplyRequest);
router.patch("/requests/:requestId", decideSupplyRequest);
router.get("/patients/:patientId/requests", listPatientSupplyRequests);

export default router;
