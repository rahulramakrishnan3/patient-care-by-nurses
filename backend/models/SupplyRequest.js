import mongoose from "mongoose";
import { CARE_SUPPLY_IDS } from "../data/careSupplies.js";

const supplyRequestSchema = new mongoose.Schema(
  {
    items: {
      type: [{
        supplyId: { enum: CARE_SUPPLY_IDS, required: true, type: String },
        name: { required: true, trim: true, type: String },
        quantity: { min: 1, required: true, type: Number },
        unit: { required: true, trim: true, type: String },
        unitPrice: { min: 0, required: true, type: Number },
      }],
      validate: {
        message: "A supply request must contain at least one item.",
        validator: (items) => items.length > 0,
      },
    },
    patientId: {
      ref: "Patient",
      required: true,
      type: mongoose.Schema.Types.ObjectId,
    },
    requestedBy: {
      ref: "User",
      required: true,
      type: mongoose.Schema.Types.ObjectId,
    },
    status: {
      default: "Pending",
      enum: ["Pending", "Accepted", "Declined"],
      type: String,
    },
    totalAmount: { min: 0, required: true, type: Number },
    currency: { default: "INR", enum: ["INR"], type: String },
    decisionBy: { ref: "User", type: mongoose.Schema.Types.ObjectId },
    decidedAt: { type: Date },
    consentConfirmed: { default: false, type: Boolean },
    consentObtainedBy: { ref: "User", type: mongoose.Schema.Types.ObjectId },
    consentObtainedAt: { type: Date },
  },
  { timestamps: true },
);

supplyRequestSchema.set("toJSON", {
  transform(_document, record) {
    record.id = record._id.toString();
    record.patientId = record.patientId.toString();
    record.requestedBy = record.requestedBy.toString();
    delete record._id;
    delete record.__v;
    delete record.updatedAt;
    return record;
  },
});

export const SupplyRequest = mongoose.model("SupplyRequest", supplyRequestSchema);
