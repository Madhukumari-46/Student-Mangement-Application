import mongoose from "mongoose";

const parentLinkSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.ObjectId,
      ref: "Institution",
      required: true,
      index: true,
    },
    parent: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    relationship: { type: String, trim: true, default: "Guardian" },
    status: {
      type: String,
      enum: ["pending", "approved", "revoked"],
      default: "pending",
    },
    verifiedVia: { type: String, default: "otp" },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

parentLinkSchema.index({ institutionId: 1, parent: 1, student: 1 }, { unique: true });

export const ParentStudentRelationship = mongoose.model(
  "ParentStudentRelationship",
  parentLinkSchema
);
