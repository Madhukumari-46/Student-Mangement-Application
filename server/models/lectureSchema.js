import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: [true, "Please provide the subject name!"],
    trim: true,
    maxLength: [60, "Subject cannot exceed 60 characters!"],
  },
  topic: {
    type: String,
    trim: true,
    default: "",
    maxLength: [100, "Topic cannot exceed 100 characters!"],
  },
  teacherName: {
    type: String,
    required: [true, "Please provide teacher or professor name!"],
    trim: true,
  },
  room: {
    type: String,
    trim: true,
    default: "TBA",
    maxLength: [40, "Room cannot exceed 40 characters!"],
  },
  date: {
    type: String,
    required: [true, "Please provide lecture date (YYYY-MM-DD)!"],
    match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format!"],
  },
  startTime: {
    type: String,
    required: [true, "Please provide start time (HH:mm)!"],
    match: [/^\d{2}:\d{2}$/, "Start time must be in HH:mm format!"],
  },
  endTime: {
    type: String,
    required: [true, "Please provide end time (HH:mm)!"],
    match: [/^\d{2}:\d{2}$/, "End time must be in HH:mm format!"],
  },
  notes: {
    type: String,
    trim: true,
    default: "",
    maxLength: [300, "Notes cannot exceed 300 characters!"],
  },
  notifyBeforeMinutes: {
    type: Number,
    default: 10,
    min: [1, "Reminder must be at least 1 minute before!"],
    max: [120, "Reminder cannot exceed 120 minutes before!"],
  },
  createdBy: {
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
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Lecture = mongoose.model("Lecture", lectureSchema);
