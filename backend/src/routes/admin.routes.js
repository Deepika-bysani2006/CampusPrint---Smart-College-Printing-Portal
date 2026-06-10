import { Router } from "express";
import { approveShop, dashboard, listShops, listUsers, removeShop, updatePricing } from "../controllers/admin.controller.js";
import { allowRoles, requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, allowRoles("admin"));
router.get("/dashboard", dashboard);
router.get("/shops", listShops);
router.patch("/shops/:id/approval", approveShop);
router.delete("/shops/:id", removeShop);
router.get("/users", listUsers);
router.put("/pricing", updatePricing);
export default router;
