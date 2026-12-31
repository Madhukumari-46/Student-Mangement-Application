import mongoose from "mongoose";

const rosterRecordSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.ObjectId,
      ref: "Institution",
      required: true,
      index: true,
    },
    recordType: {
      type: String,
      enum: ["student", "faculty", "admin"],
      required: true,
    },
    externalId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    classLevel: { type: String, trim: true, default: "" },
    section: { type: String, trim: true, default: "" },
    department: { type: String, trim: true, default: "" },
    semester: { type: String, trim: true, default: "" },
    claimedBy: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      default: null,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

rosterRecordSchema.index(
  { institutionId: 1, recordType: 1, externalId: 1 },
  { unique: true }
);

export const RosterRecord = mongoose.model("RosterRecord", rosterRecordSchema);
