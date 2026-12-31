import mongoose from "mongoose";

const noticeSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.ObjectId,
      ref: "Institution",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxLength: 120 },
    body: { type: String, required: true, trim: true, maxLength: 2000 },
    category: {
      type: String,
      default: "general",
      enum: [
        "general",
        "admissions",
        "counselling",
        "examinations",
        "results",
        "scholarships",
        "fees",
        "holidays",
        "events",
        "placements",
        "ptm",
      ],
    },
    priority: {
      type: String,
      enum: ["low", "normal", "high", "urgent"],
      default: "normal",
    },
    targetRoles: {
      type: [String],
      default: ["student", "parent", "teacher", "staff", "admin"],
    },
    eventDate: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

noticeSchema.index({ institutionId: 1, createdAt: -1 });

export const Notice = mongoose.model("Notice", noticeSchema);
