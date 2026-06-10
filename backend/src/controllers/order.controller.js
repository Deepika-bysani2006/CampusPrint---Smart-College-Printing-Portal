import QRCode from "qrcode";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { Shop } from "../models/Shop.js";
import { calculateOrderCost } from "../services/pricing.service.js";
import { reserveSlot } from "../services/slot.service.js";
import { generateToken } from "../utils/tokens.js";

export async function quoteOrder(req, res) {
  const { files = [], options = {}, collegeName } = req.body;
  res.json(await calculateOrderCost(files, options, collegeName || req.user.collegeName));
}

export async function createOrder(req, res) {
  const { shopId, files = [], options = {}, pickupSlotStart, paymentMode = "online", paymentId } = req.body;
  const shop = await Shop.findById(shopId);
  if (!shop || shop.status !== "approved") return res.status(400).json({ message: "Approved shop is required" });

  const quote = await calculateOrderCost(files, options, req.user.collegeName);
  if (paymentMode === "online") {
    const payment = await Payment.findOne({ _id: paymentId, student: req.user._id, status: "paid" });
    if (!payment) return res.status(402).json({ message: "Payment must be completed before creating the order" });
  }

  const slot = await reserveSlot(shop._id, pickupSlotStart, quote.workloadPoints);
  const token = generateToken();
  const order = await Order.create({
    student: req.user._id,
    shop: shop._id,
    token,
    files,
    options,
    pickupSlot: { start: slot.start, end: slot.end, label: slot.label },
    ...quote,
    paymentMode,
    paymentStatus: paymentMode === "online" ? "paid" : "pending",
    filesDeleteAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
  });
  order.qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify({ orderId: order._id, token }));
  await order.save();
  if (paymentId) await Payment.findByIdAndUpdate(paymentId, { order: order._id });
  req.app.get("io")?.to(`shop:${shop._id}`).emit("order:new", order);
  req.app.get("io")?.to("admin").emit("order:new", order);
  res.status(201).json({ order });
}

export async function listMyOrders(req, res) {
  const orders = await Order.find({ student: req.user._id }).populate("shop", "shopName location").sort({ createdAt: -1 });
  res.json({ orders });
}

export async function getOrder(req, res) {
  const shop = req.user.role === "shop" ? await Shop.findOne({ owner: req.user._id }) : null;
  const order = await Order.findOne({ _id: req.params.id, $or: [{ student: req.user._id }, { shop: shop?._id }] });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json({ order });
}

export async function invoice(req, res) {
  const order = await Order.findOne({ _id: req.params.id, student: req.user._id }).populate("shop", "shopName").populate("student", "name rollNumber");
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json({
    invoice: {
      number: `INV-${order.token}-${order._id.toString().slice(-6)}`,
      student: order.student,
      shop: order.shop,
      amount: order.totalAmount,
      status: order.paymentStatus,
      issuedAt: order.createdAt
    }
  });
}
