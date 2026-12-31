import mongoose from "mongoose";

const DEFAULT_SCHOOL_LEVELS = [
  "Playgroup / Nursery",
  "LKG / UKG",
  "Prep",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
];

const institutionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Institution name is required"],
      trim: true,
      maxLength: 120,
    },
    code: {
      type: String,
      required: [true, "Institution code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      maxLength: 30,
    },
    type: {
      type: String,
      enum: ["school", "college", "university"],
      required: true,
    },
    levels: {
      type: [String],
      default: function () {
        return this.type === "school" ? DEFAULT_SCHOOL_LEVELS : [];
      },
    },
    logoUrl: { type: String, default: "" },
    address: { type: String, default: "" },
    contactEmail: { type: String, default: "" },
    academicSession: { type: String, default: "2026-27" },
    attendanceThreshold: { type: Number, default: 75, min: 1, max: 100 },
    gradingSystem: {
      mode: {
        type: String,
        enum: ["percentage", "gpa", "sgpa_cgpa"],
        default: function () {
          return this.type === "school" ? "percentage" : "sgpa_cgpa";
        },
      },
      passPercentage: { type: Number, default: 35, min: 1, max: 100 },
    },
    communicationPolicy: {
      parentTeacherChatEnabled: { type: Boolean, default: true },
      hideTeacherPhone: { type: Boolean, default: true },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Institution = mongoose.model("Institution", institutionSchema);
