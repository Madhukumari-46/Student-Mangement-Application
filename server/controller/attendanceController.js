import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Attendance } from "../models/attendanceSchema.js";
import { formatAttendanceRecord } from "../utils/attendanceCalc.js";

const resolveStudentId = (req) => {
  if (req.user.role === "teacher" && req.body.studentId) {
    return req.body.studentId;
  }
  return req.user._id;
};

export const getMyAttendance = catchAsyncErrors(async (req, res) => {
  const records = await Attendance.find({ student: req.user._id }).sort({
    subject: 1,
  });
  res.status(200).json({
    success: true,
    attendance: records.map(formatAttendanceRecord),
  });
});

export const getStudentAttendance = catchAsyncErrors(async (req, res) => {
  const records = await Attendance.find({
    student: req.params.studentId,
  }).sort({ subject: 1 });
  res.status(200).json({
    success: true,
    attendance: records.map(formatAttendanceRecord),
  });
});

export const upsertSubjectAttendance = catchAsyncErrors(
  async (req, res, next) => {
    const { subject, attendedClasses, totalClasses, targetPercentage } =
      req.body;
    if (!subject || !subject.trim()) {
      return next(new ErrorHandler("Subject name is required!", 400));
    }

    const attended = Number(attendedClasses ?? 0);
    const total = Number(totalClasses ?? 0);
    if (attended < 0 || total < 0 || attended > total) {
      return next(
        new ErrorHandler(
          "Attended classes must be between 0 and total classes!",
          400
        )
      );
    }

    const target = Math.min(100, Math.max(1, Number(targetPercentage ?? 75)));
    const student = resolveStudentId(req);

    const record = await Attendance.findOneAndUpdate(
      { student, subject: subject.trim() },
      {
        $set: {
          institutionId: req.user.institutionId || null,
          attendedClasses: attended,
          totalClasses: total,
          targetPercentage: target,
          updatedAt: Date.now(),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Attendance saved!",
      record: formatAttendanceRecord(record),
    });
  }
);

export const markAttendance = catchAsyncErrors(async (req, res, next) => {
  const { subject, status } = req.body;
  if (!subject || !subject.trim()) {
    return next(new ErrorHandler("Subject name is required!", 400));
  }
  if (!["present", "absent"].includes(status)) {
    return next(
      new ErrorHandler("Status must be 'present' or 'absent'!", 400)
    );
  }

  const student = resolveStudentId(req);
  const incAttended = status === "present" ? 1 : 0;

  const record = await Attendance.findOneAndUpdate(
    { student, subject: subject.trim() },
    {
      $inc: { totalClasses: 1, attendedClasses: incAttended },
      $setOnInsert: {
        targetPercentage: 75,
        institutionId: req.user.institutionId || null,
      },
      $set: { updatedAt: Date.now() },
    },
    { new: true, upsert: true }
  );

  res.status(200).json({
    success: true,
    message: `Marked ${status} for ${subject.trim()}!`,
    record: formatAttendanceRecord(record),
  });
});

export const updateTargetPercentage = catchAsyncErrors(
  async (req, res, next) => {
    const target = Number(req.body.targetPercentage);
    if (Number.isNaN(target) || target < 1 || target > 100) {
      return next(
        new ErrorHandler("Target percentage must be between 1 and 100!", 400)
      );
    }

    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return next(new ErrorHandler("Attendance record not found!", 404));
    }
    const isOwner = record.student.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "teacher") {
      return next(new ErrorHandler("Not allowed to update this record!", 403));
    }

    record.targetPercentage = target;
    record.updatedAt = Date.now();
    await record.save();

    res.status(200).json({
      success: true,
      message: "Target percentage updated!",
      record: formatAttendanceRecord(record),
    });
  }
);

export const deleteSubjectAttendance = catchAsyncErrors(
  async (req, res, next) => {
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return next(new ErrorHandler("Attendance record not found!", 404));
    }
    const isOwner = record.student.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "teacher") {
      return next(new ErrorHandler("Not allowed to delete this record!", 403));
    }
    await record.deleteOne();
    res.status(200).json({
      success: true,
      message: "Subject removed!",
    });
  }
);
