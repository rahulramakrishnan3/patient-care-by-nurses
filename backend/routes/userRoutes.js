import { Router } from "express";
import { listUsers } from "../controllers/userController.js";
import { protect, requireDoctor } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", protect, requireDoctor, listUsers);

export default router;
