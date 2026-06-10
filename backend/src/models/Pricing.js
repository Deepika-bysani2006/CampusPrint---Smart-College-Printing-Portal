import mongoose from "mongoose";

const pricingSchema = new mongoose.Schema(
  {
    collegeName: { type: String, default: "default", unique: true },
    bwSingle: { type: Number, default: 2 },
    bwDouble: { type: Number, default: 3 },
    colorSingle: { type: Number, default: 8 },
    colorDouble: { type: Number, default: 12 },
    spiralBinding: { type: Number, default: 35 },
    fileBinding: { type: Number, default: 15 },
    stapling: { type: Number, default: 3 }
  },
  { timestamps: true }
);

export const Pricing = mongoose.model("Pricing", pricingSchema);
