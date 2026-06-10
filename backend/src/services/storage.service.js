import fs from "fs/promises";
import path from "path";
import { v4 as uuid } from "uuid";
import { v2 as cloudinary } from "cloudinary";

export async function storeFile(file, folder = "orders") {
  const provider = process.env.STORAGE_PROVIDER || "local";
  const key = `${folder}/${uuid()}-${file.originalname}`;

  if (provider === "cloudinary") {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });
    const uploaded = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder, resource_type: "auto" }, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
      stream.end(file.buffer);
    });
    return { url: uploaded.secure_url, storageKey: uploaded.public_id };
  }

  const root = path.join(process.cwd(), process.env.UPLOAD_DIR || "uploads");
  const fullPath = path.join(root, key);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, file.buffer);
  return { url: `/uploads/${key.replaceAll("\\", "/")}`, storageKey: key };
}

export async function deleteStoredFile(storageKey) {
  if (!storageKey) return;
  if ((process.env.STORAGE_PROVIDER || "local") === "cloudinary") {
    await cloudinary.uploader.destroy(storageKey, { resource_type: "raw" }).catch(() => {});
    return;
  }
  const fullPath = path.join(process.cwd(), process.env.UPLOAD_DIR || "uploads", storageKey);
  await fs.unlink(fullPath).catch(() => {});
}
