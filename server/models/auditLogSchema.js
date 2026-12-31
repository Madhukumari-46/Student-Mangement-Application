import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.ObjectId,
      ref: "Institution",
      default: null,
      index: true,
    },
    actor: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      default: null,
    },
    action: { type: String, required: true, trim: true },
    targetModel: { type: String, default: "" },
    targetId: { type: String, default: "" },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
