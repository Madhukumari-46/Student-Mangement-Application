import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  institutionId: {
    type: mongoose.Schema.ObjectId,
    ref: "Institution",
    default: null,
    index: true,
  },
  subject: {
    type: String,
    required: [true, "Please provide a subject name!"],
    trim: true,
    maxLength: [60, "Subject cannot exceed 60 characters!"],
  },
  attendedClasses: {
    type: Number,
    required: true,
    default: 0,
    min: [0, "Attended classes cannot be negative!"],
  },
  totalClasses: {
    type: Number,
    required: true,
    default: 0,
    min: [0, "Total classes cannot be negative!"],
  },
  targetPercentage: {
    type: Number,
    default: 75,
    min: [1, "Target percentage must be at least 1%!"],
    max: [100, "Target percentage cannot exceed 100%!"],
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

attendanceSchema.index({ student: 1, subject: 1 }, { unique: true });

export const Attendance = mongoose.model("Attendance", attendanceSchema);
