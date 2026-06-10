import { Router } from "express";
import { uploadOrderPdfs, uploadShopProofs } from "../controllers/upload.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { uploadImages, uploadPdfs } from "../middleware/upload.js";

const router = Router();
router.post("/pdfs", requireAuth, uploadPdfs.array("files", 4), uploadOrderPdfs);
router.post("/shop-proofs", requireAuth, uploadImages.array("images", 4), uploadShopProofs);
export default router;
