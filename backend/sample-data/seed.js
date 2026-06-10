import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import QRCode from "qrcode";
import { User } from "../src/models/User.js";
import { Shop } from "../src/models/Shop.js";
import { Order } from "../src/models/Order.js";
import { Pricing } from "../src/models/Pricing.js";

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/campusprint");
await Promise.all([User.deleteMany({}), Shop.deleteMany({}), Order.deleteMany({}), Pricing.deleteMany({})]);

const admin = await User.create({ role: "admin", name: "CampusPrint Admin", email: "admin@campusprint.local", passwordHash: await bcrypt.hash("Admin@12345", 12), profileComplete: true });
const student = await User.create({ role: "student", name: "Ananya Rao", email: "ananya@example.com", rollNumber: "21CSE042", collegeName: "City Engineering College", phone: "9876543210", profileComplete: true });
const shopUser = await User.create({ role: "shop", name: "Ravi Kumar", email: "ravi@xerox.local", phone: "9876500000", collegeName: "City Engineering College", shopId: "CP-XEROX-001", passwordHash: await bcrypt.hash("Shop@12345", 12), profileComplete: true });
const shop = await Shop.create({ owner: shopUser._id, shopId: "CP-XEROX-001", shopName: "QuickPrint Xerox", ownerName: "Ravi Kumar", phone: "9876500000", collegeName: "City Engineering College", location: "Gate 2, Library Block", status: "approved", qrCodeUrl: await QRCode.toDataURL("campusprint://shop/CP-XEROX-001") });
await Pricing.create({ collegeName: "default" });
await Order.create({
  student: student._id,
  shop: shop._id,
  token: "A12",
  files: [{ originalName: "assignment.pdf", url: "/uploads/demo/assignment.pdf", storageKey: "demo/assignment.pdf", pages: 18, settings: { side: "double", color: "bw", copies: 1, slidesPerPage: 1 } }],
  pickupSlot: { start: new Date(Date.now() + 3 * 60 * 60 * 1000), end: new Date(Date.now() + 3.5 * 60 * 60 * 1000), label: "2:00 PM - 2:30 PM" },
  totalPages: 18,
  workloadPoints: 1,
  totalAmount: 27,
  paymentMode: "online",
  paymentStatus: "paid",
  status: "pending",
  filesDeleteAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
});

console.log({ admin: admin.email, student: student.email, shop: shop.shopId });
await mongoose.disconnect();
