import cron from "node-cron";
import { Order } from "../models/Order.js";
import { deleteStoredFile } from "../services/storage.service.js";

export function startCleanupJob() {
  cron.schedule("*/30 * * * *", async () => {
    const expired = await Order.find({ filesDeleteAt: { $lte: new Date() }, "files.0.storageKey": { $exists: true } }).limit(50);
    for (const order of expired) {
      await Promise.all(order.files.map((file) => deleteStoredFile(file.storageKey)));
      order.files = order.files.map((file) => ({ ...file.toObject(), url: "", storageKey: "" }));
      await order.save();
    }
  });
}
