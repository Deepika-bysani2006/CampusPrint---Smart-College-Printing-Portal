import { Router } from "express";
import { adminLogin, completeStudentProfile, demoLogin, firebaseLogin, me, shopPasswordLogin } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.post("/firebase", firebaseLogin);
router.post("/student/profile", requireAuth, completeStudentProfile);
router.post("/shop/login", shopPasswordLogin);
router.post("/admin/login", adminLogin);
router.post("/demo", demoLogin);
router.get("/me", requireAuth, me);
export default router;
