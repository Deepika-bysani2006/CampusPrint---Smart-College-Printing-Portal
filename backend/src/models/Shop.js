import mongoose from "mongoose";

const shopSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    shopId: { type: String, unique: true, required: true },
    shopName: { type: String, required: true },
    ownerName: { type: String, required: true },
    phone: { type: String, required: true },
    collegeName: { type: String, required: true },
    location: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    proofImages: [
      {
        label: String,
        url: String,
        storageKey: String
      }
    ],
    qrCodeUrl: String,
    workload: { type: String, enum: ["green", "yellow", "red"], default: "green" }
  },
  { timestamps: true }
);

export const Shop = mongoose.model("Shop", shopSchema);
