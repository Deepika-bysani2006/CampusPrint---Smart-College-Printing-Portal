import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { Shop } from "../models/Shop.js";
import { Order } from "../models/Order.js";
import { Pricing } from "../models/Pricing.js";

export async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL;
  if (!email || (await User.exists({ email, role: "admin" }))) return;
  await User.create({ role: "admin", name: "CampusPrint Admin", email, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@12345", 12), profileComplete: true });
}

export async function dashboard(_req, res) {
  const [students, shops, pendingShops, orders, revenue] = await Promise.all([
    User.countDocuments({ role: "student" }),
    Shop.countDocuments({ status: "approved" }),
    Shop.countDocuments({ status: "pending" }),
    Order.countDocuments(),
    Order.aggregate([{ $match: { paymentStatus: "paid" } }, { $group: { _id: null, amount: { $sum: "$totalAmount" } } }])
  ]);
  const recentOrders = await Order.find().populate("student", "name rollNumber").populate("shop", "shopName").sort({ createdAt: -1 }).limit(20);
  res.json({ metrics: { students, shops, pendingShops, orders, revenue: revenue[0]?.amount || 0 }, recentOrders });
}

export async function listShops(req, res) {
  const shops = await Shop.find(req.query.status ? { status: req.query.status } : {}).populate("owner", "email phone").sort({ createdAt: -1 });
  res.json({ shops });
}

export async function approveShop(req, res) {
  const shop = await Shop.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!shop) return res.status(404).json({ message: "Shop not found" });
  res.json({ shop });
}

export async function removeShop(req, res) {
  const shop = await Shop.findById(req.params.id);
  if (!shop) return res.status(404).json({ message: "Shop not found" });
  await Promise.all([
    Shop.deleteOne({ _id: shop._id }),
    User.deleteOne({ _id: shop.owner }),
    Order.updateMany({ shop: shop._id, status: { $ne: "completed" } }, { status: "cancelled" })
  ]);
  res.json({ message: "Shop removed" });
}

export async function listUsers(_req, res) {
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
  res.json({ users });
}

export async function updatePricing(req, res) {
  const pricing = await Pricing.findOneAndUpdate({ collegeName: req.body.collegeName || "default" }, req.body, { upsert: true, new: true });
  res.json({ pricing });
}
