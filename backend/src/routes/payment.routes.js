import { Router } from "express";
import { createPaymentOrder, verifyPayment } from "../controllers/payment.controller.js";
import { allowRoles, requireAuth } from "../middleware/auth.js";

const router = Router();
router.post("/razorpay/order", requireAuth, allowRoles("student"), createPaymentOrder);
router.post("/razorpay/verify", requireAuth, allowRoles("student"), verifyPayment);
export default router;
