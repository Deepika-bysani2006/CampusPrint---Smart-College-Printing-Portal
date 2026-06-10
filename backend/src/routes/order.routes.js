import { Router } from "express";
import { createOrder, getOrder, invoice, listMyOrders, quoteOrder } from "../controllers/order.controller.js";
import { allowRoles, requireAuth } from "../middleware/auth.js";

const router = Router();
router.post("/quote", requireAuth, allowRoles("student"), quoteOrder);
router.post("/", requireAuth, allowRoles("student"), createOrder);
router.get("/mine", requireAuth, allowRoles("student"), listMyOrders);
router.get("/:id", requireAuth, getOrder);
router.get("/:id/invoice", requireAuth, allowRoles("student"), invoice);
export default router;
