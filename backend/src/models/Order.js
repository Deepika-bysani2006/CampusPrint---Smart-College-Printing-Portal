import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
  {
    originalName: String,
    url: String,
    storageKey: String,
    pages: { type: Number, default: 1 },
    settings: {
      side: { type: String, enum: ["single", "double"], default: "single" },
      color: { type: String, enum: ["bw", "color"], default: "bw" },
      copies: { type: Number, min: 1, max: 10, default: 1 },
      pageRange: String,
      slidesPerPage: { type: Number, enum: [1, 2, 4, 6], default: 1 }
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    token: { type: String, required: true },
    files: [fileSchema],
    options: {
      spiralBinding: { type: Boolean, default: false },
      fileBinding: { type: Boolean, default: false },
      stapling: { type: Boolean, default: false }
    },
    pickupSlot: {
      start: Date,
      end: Date,
      label: String
    },
    totalPages: { type: Number, default: 0 },
    workloadPoints: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    paymentMode: { type: String, enum: ["online", "offline"], default: "online" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
    status: {
      type: String,
      enum: ["pending", "printing", "printed", "ready", "completed", "cancelled"],
      default: "pending"
    },
    qrCodeDataUrl: String,
    printedAt: Date,
    completedAt: Date,
    filesDeleteAt: Date
  },
  { timestamps: true }
);

orderSchema.index({ shop: 1, token: 1 });
orderSchema.index({ student: 1, createdAt: -1 });

export const Order = mongoose.model("Order", orderSchema);
