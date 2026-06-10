import bcrypt from "bcryptjs";
import QRCode from "qrcode";
import { User } from "../models/User.js";
import { Shop } from "../models/Shop.js";
import { Order } from "../models/Order.js";
import { deleteStoredFile, storeFile } from "../services/storage.service.js";
import { pressureForWorkload } from "../services/slot.service.js";
import { makeShopId } from "../utils/tokens.js";

export async function registerShop(req, res) {
  const { shopName, ownerName, phone, collegeName, location, email, password } = req.body;
  const shopId = makeShopId(shopName);
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ role: "shop", name: ownerName, email, phone, collegeName, shopId, passwordHash, profileComplete: true });
  const proofImages = await Promise.all((req.files || []).map(async (file) => ({ label: file.fieldname, ...(await storeFile(file, "shops")) })));
  const qrCodeUrl = await QRCode.toDataURL(`campusprint://shop/${shopId}`);
  const shop = await Shop.create({ owner: user._id, shopId, shopName, ownerName, phone, collegeName, location, proofImages, qrCodeUrl });
  res.status(201).json({ message: "Shop registration submitted for approval", shopId, shop });
}

export async function listApprovedShops(req, res) {
  const shops = await Shop.find({ status: "approved" }).select("shopName collegeName location workload qrCodeUrl").sort({ shopName: 1 });
  res.json({ shops });
}

export async function shopDashboard(req, res) {
  const shop = await Shop.findOne({ owner: req.user._id });
  if (!shop) return res.status(404).json({ message: "Shop not found" });
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [totalOrders, pendingOrders, completedOrders, revenue, workload] = await Promise.all([
    Order.countDocuments({ shop: shop._id }),
    Order.countDocuments({ shop: shop._id, status: { $in: ["pending", "printing", "printed", "ready"] } }),
    Order.countDocuments({ shop: shop._id, status: "completed" }),
    Order.aggregate([{ $match: { shop: shop._id, paymentStatus: "paid", createdAt: { $gte: today } } }, { $group: { _id: null, amount: { $sum: "$totalAmount" } } }]),
    buildHourlyWorkload(shop._id)
  ]);
  const orders = await Order.find({ shop: shop._id }).populate("student", "name rollNumber phone").sort({ createdAt: -1 }).limit(80);
  const activeWorkloadPoints = orders.filter((order) => ["pending", "printing", "printed", "ready"].includes(order.status)).reduce((sum, order) => sum + (order.workloadPoints || 0), 0);
  const queuePressure = pressureForWorkload(activeWorkloadPoints, 40);
  res.json({
    shop,
    metrics: {
      totalOrders,
      pendingOrders,
      completedOrders,
      revenueToday: revenue[0]?.amount || 0,
      activeWorkloadPoints,
      queuePressure,
      estimatedCompletionMinutes: queuePressure.waitMinutes
    },
    workload,
    orders
  });
}

export async function updateOrderStatus(req, res) {
  const shop = await Shop.findOne({ owner: req.user._id });
  const order = await Order.findOne({ _id: req.params.id, shop: shop?._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  order.status = req.body.status;
  if (req.body.status === "printed") {
    order.printedAt = new Date();
  }
  if (req.body.status === "completed") {
    order.completedAt = new Date();
    order.filesDeleteAt = new Date();
    await Promise.all(order.files.map((file) => deleteStoredFile(file.storageKey)));
    order.files = order.files.map((file) => ({ ...file.toObject(), url: "", storageKey: "" }));
  }
  await order.save();
  req.app.get("io")?.to(`user:${order.student}`).emit("order:update", order);
  req.app.get("io")?.to(`shop:${shop._id}`).emit("order:update", order);
  res.json({ order });
}

export async function dispatchPrint(req, res) {
  const shop = await Shop.findOne({ owner: req.user._id });
  const order = await Order.findOne({ _id: req.params.id, shop: shop?._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  order.status = "printing";
  await order.save();
  res.json({ message: "Print job dispatched to connected local print agent", order });
}

async function buildHourlyWorkload(shopId) {
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);
  const orders = await Order.find({
    shop: shopId,
    "pickupSlot.start": { $gte: dayStart, $lt: dayEnd },
    status: { $ne: "cancelled" }
  }).select("pickupSlot workloadPoints status");

  const rows = [];
  for (let hour = 9; hour < 17; hour += 1) {
    const start = new Date(dayStart);
    start.setHours(hour, 0, 0, 0);
    const end = new Date(dayStart);
    end.setHours(hour + 1, 0, 0, 0);
    const hourOrders = orders.filter((order) => {
      const pickup = new Date(order.pickupSlot?.start || 0);
      return pickup >= start && pickup < end;
    });
    const workloadPoints = hourOrders.reduce((sum, order) => sum + (order.workloadPoints || 0), 0);
    const pressure = pressureForWorkload(workloadPoints, 40);
    rows.push({
      start,
      end,
      label: `${start.toLocaleTimeString("en-IN", { hour: "numeric" })} - ${end.toLocaleTimeString("en-IN", { hour: "numeric" })}`,
      orderCount: hourOrders.length,
      workloadPoints,
      maxPoints: 40,
      pressure,
      isFull: workloadPoints >= 40,
      estimatedCompletionLoad: pressure.waitMinutes
    });
  }
  return rows;
}
