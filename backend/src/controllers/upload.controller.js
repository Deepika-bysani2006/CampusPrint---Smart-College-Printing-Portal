import { storeFile } from "../services/storage.service.js";

export async function uploadOrderPdfs(req, res) {
  const files = await Promise.all(
    (req.files || []).slice(0, 4).map(async (file) => ({
      originalName: file.originalname,
      ...(await storeFile(file, "orders")),
      pages: Number(req.body.pages || 1)
    }))
  );
  res.status(201).json({ files });
}

export async function uploadShopProofs(req, res) {
  const files = await Promise.all(
    (req.files || []).map(async (file) => ({
      originalName: file.originalname,
      ...(await storeFile(file, "shops"))
    }))
  );
  res.status(201).json({ files });
}
