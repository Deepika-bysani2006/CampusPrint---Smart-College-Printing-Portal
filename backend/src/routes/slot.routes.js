import { Router } from "express";
import { listSlots } from "../controllers/slot.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.get("/:shopId", requireAuth, listSlots);
export default router;
