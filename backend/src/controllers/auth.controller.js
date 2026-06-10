import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import QRCode from "qrcode";
import { getFirebaseAdmin } from "../config/firebase.js";
import { User } from "../models/User.js";
import { Shop } from "../models/Shop.js";
import { Pricing } from "../models/Pricing.js";

function sign(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
}

export async function firebaseLogin(req, res) {
  const { idToken, role = "student" } = req.body;
  const firebase = getFirebaseAdmin();
  if (!firebase) return res.status(503).json({ message: "Firebase admin is not configured" });
  const decoded = await firebase.auth().verifyIdToken(idToken);
  const user = await User.findOneAndUpdate(
    { firebaseUid: decoded.uid, role },
    { $setOnInsert: { email: decoded.email, name: decoded.name || decoded.email, firebaseUid: decoded.uid, role } },
    { upsert: true, new: true }
  ).select("-passwordHash");
  res.json({ token: sign(user), user });
}

export async function completeStudentProfile(req, res) {
  const { name, rollNumber, collegeName, phone } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { name, rollNumber, collegeName, phone, profileComplete: true }, { new: true }).select("-passwordHash");
  res.json({ user });
}

export async function shopPasswordLogin(req, res) {
  const { shopId, identifier, password } = req.body;
  const loginId = identifier || shopId;
  const user = await User.findOne({
    role: "shop",
    $or: [{ shopId: loginId }, { email: loginId?.toLowerCase() }]
  });
  if (!user || !(await bcrypt.compare(password, user.passwordHash || ""))) return res.status(401).json({ message: "Invalid shop credentials" });
  const shop = await Shop.findOne({ owner: user._id });
  if (!shop || shop.status !== "approved") return res.status(403).json({ message: "Shop is pending admin approval" });
  res.json({ token: sign(user), user, shop });
}

export async function adminLogin(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase(), role: "admin" });
  if (!user || !(await bcrypt.compare(password, user.passwordHash || ""))) return res.status(401).json({ message: "Invalid admin credentials" });
  res.json({ token: sign(user), user });
}

export async function me(req, res) {
  const shop = req.user.role === "shop" ? await Shop.findOne({ owner: req.user._id }) : null;
  res.json({ user: req.user, shop });
}

export async function demoLogin(req, res) {
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({ message: "Demo login is disabled in production" });
  }

  const { role } = req.body;
  await Pricing.findOneAndUpdate({ collegeName: "default" }, {}, { upsert: true, new: true });

  if (role === "student") {
    const user = await User.findOneAndUpdate(
      { email: "ananya@example.com", role: "student" },
      {
        name: "Ananya Rao",
        email: "ananya@example.com",
        role: "student",
        rollNumber: "21CSE042",
        collegeName: "City Engineering College",
        phone: "9876543210",
        profileComplete: true
      },
      { upsert: true, new: true }
    ).select("-passwordHash");
    return res.json({ token: sign(user), user });
  }

  if (role === "shop") {
    const passwordHash = await bcrypt.hash("Shop@12345", 12);
    const user = await User.findOneAndUpdate(
      { shopId: "CP-XEROX-001", role: "shop" },
      {
        name: "Demo Shop Owner",
        email: "shop@campusprint.local",
        phone: "9876500000",
        collegeName: "City Engineering College",
        shopId: "CP-XEROX-001",
        role: "shop",
        passwordHash,
        profileComplete: true
      },
      { upsert: true, new: true }
    );
    const shop = await Shop.findOneAndUpdate(
      { shopId: "CP-XEROX-001" },
      {
        owner: user._id,
        shopId: "CP-XEROX-001",
        shopName: "QuickPrint Xerox",
        ownerName: "Demo Shop Owner",
        phone: "9876500000",
        collegeName: "City Engineering College",
        location: "Gate 2, Library Block",
        status: "approved",
        qrCodeUrl: await QRCode.toDataURL("campusprint://shop/CP-XEROX-001")
      },
      { upsert: true, new: true }
    );
    const safeUser = await User.findById(user._id).select("-passwordHash");
    return res.json({ token: sign(user), user: safeUser, shop });
  }

  if (role === "admin") {
    await ensureDemoAdmin();
    const user = await User.findOne({ email: "admin@campusprint.local", role: "admin" }).select("-passwordHash");
    return res.json({ token: sign(user), user });
  }

  return res.status(400).json({ message: "Unsupported demo role" });
}

async function ensureDemoAdmin() {
  const passwordHash = await bcrypt.hash("Admin@12345", 12);
  await User.findOneAndUpdate(
    { email: "admin@campusprint.local", role: "admin" },
    { name: "CampusPrint Admin", email: "admin@campusprint.local", role: "admin", passwordHash, profileComplete: true },
    { upsert: true, new: true }
  );
}
