import mongoose from "mongoose";

const pickupSlotSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    label: String,
    workloadPoints: { type: Number, default: 0 },
    maxPoints: { type: Number, default: 40 },
    disabled: { type: Boolean, default: false }
  },
  { timestamps: true }
);

pickupSlotSchema.index({ shop: 1, start: 1 }, { unique: true });

export const PickupSlot = mongoose.model("PickupSlot", pickupSlotSchema);
