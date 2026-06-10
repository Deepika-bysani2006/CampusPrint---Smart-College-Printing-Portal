import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["student", "shop", "admin"], required: true },
    name: { type: String, required: true },
    email: { type: String, lowercase: true, trim: true },
    firebaseUid: String,
    passwordHash: String,
    rollNumber: String,
    collegeName: String,
    phone: String,
    shopId: String,
    blocked: { type: Boolean, default: false },
    profileComplete: { type: Boolean, default: false }
  },
  { timestamps: true }
);

userSchema.index({ email: 1, role: 1 });
userSchema.index({ shopId: 1 }, { sparse: true, unique: true });

export const User = mongoose.model("User", userSchema);
