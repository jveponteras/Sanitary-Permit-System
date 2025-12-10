import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    payerName: {
      type: String,
      required: true,
      trim: true,
      maxLength: [100, "Payer name cannot exceed 100 characters."],
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0, "Amount must be greater than or equal to 0."],
    },
    method: {
      type: String,
      enum: ["Cash", "GCash", "Bank Transfer", "Other"],
      default: "Cash",
    },
    referenceNumber: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },
    notes: {
      type: String,
      default: "",
      maxLength: [500, "Notes cannot exceed 500 characters."],
    },
  },
  {
    timestamps: true,
  }
);

export const Payment = mongoose.model("Payment", paymentSchema);


