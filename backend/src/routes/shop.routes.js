import { Router } from "express";
import { dispatchPrint, listApprovedShops, registerShop, shopDashboard, updateOrderStatus } from "../controllers/shop.controller.js";
import { allowRoles, requireAuth } from "../middleware/auth.js";
import { uploadImages } from "../middleware/upload.js";

const router = Router();
router.post("/register", uploadImages.array("images", 4), registerShop);
router.get("/approved", requireAuth, listApprovedShops);
router.get("/dashboard", requireAuth, allowRoles("shop"), shopDashboard);
router.patch("/orders/:id/status", requireAuth, allowRoles("shop"), updateOrderStatus);
router.post("/orders/:id/print", requireAuth, allowRoles("shop"), dispatchPrint);
export default router;
