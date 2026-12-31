import mongoose from "mongoose";

const studentIdCardSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.ObjectId,
      ref: "Institution",
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    cardNumber: { type: String, required: true, unique: true },
    verificationToken: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ["active", "revoked", "replacement_requested"],
      default: "active",
    },
    academicYear: { type: String, default: "2026-27" },
    issuedAt: { type: Date, default: Date.now },
    validUntil: { type: Date, required: true },
  },
  { timestamps: true }
);

export const StudentIDCard = mongoose.model("StudentIDCard", studentIdCardSchema);
