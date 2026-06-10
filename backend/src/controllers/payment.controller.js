import crypto from "crypto";
import Razorpay from "razorpay";
import { Payment } from "../models/Payment.js";

function razorpay() {
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}

export async function createPaymentOrder(req, res) {
  const { amount, metadata } = req.body;
  if (process.env.MOCK_RAZORPAY === "true") {
    const payment = await Payment.create({ student: req.user._id, amount, razorpayOrderId: `mock_${Date.now()}`, status: "paid", metadata });
    return res.json({ payment, razorpayOrder: { id: payment.razorpayOrderId, amount: amount * 100, currency: "INR" }, key: "mock" });
  }
  const razorpayOrder = await razorpay().orders.create({ amount: amount * 100, currency: "INR", receipt: `cp_${Date.now()}` });
  const payment = await Payment.create({ student: req.user._id, amount, razorpayOrderId: razorpayOrder.id, metadata });
  res.json({ payment, razorpayOrder, key: process.env.RAZORPAY_KEY_ID });
}

export async function verifyPayment(req, res) {
  const { paymentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const payment = await Payment.findOne({ _id: paymentId, student: req.user._id });
  if (!payment) return res.status(404).json({ message: "Payment not found" });
  if (process.env.MOCK_RAZORPAY === "true") {
    payment.status = "paid";
    await payment.save();
    return res.json({ payment });
  }
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
  if (expected !== razorpay_signature) return res.status(400).json({ message: "Invalid payment signature" });
  Object.assign(payment, { razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, status: "paid" });
  await payment.save();
  res.json({ payment });
}
