import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Attendance } from "../models/attendanceSchema.js";
import { Lecture } from "../models/lectureSchema.js";
import { Notice } from "../models/noticeSchema.js";
import { ParentStudentRelationship } from "../models/parentLinkSchema.js";
import { formatAttendanceRecord } from "../utils/attendanceCalc.js";

export const getLinkedChildren = catchAsyncErrors(async (req, res) => {
  const links = await ParentStudentRelationship.find({
    institutionId: req.institutionId,
    parent: req.user._id,
  })
    .populate("student", "name email externalId classLevel section avatar")
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    children: links.map((link) => ({
      linkId: link._id,
      relationship: link.relationship,
      status: link.status,
      student: link.student,
    })),
  });
});

export const getChildSummary = catchAsyncErrors(async (req, res, next) => {
  const link = await ParentStudentRelationship.findOne({
    institutionId: req.institutionId,
    parent: req.user._id,
    student: req.params.studentId,
    status: "approved",
  }).populate("student", "name email externalId classLevel section avatar");

  if (!link) {
    return next(
      new ErrorHandler(
        "No approved parent link found for this student!",
        403
      )
    );
  }

  const [attendance, lectures, notices] = await Promise.all([
    Attendance.find({
      institutionId: req.institutionId,
      student: link.student._id,
    }).sort({ subject: 1 }),
    Lecture.find({ institutionId: req.institutionId })
      .sort({ date: 1, startTime: 1 })
      .limit(10),
    Notice.find({
      institutionId: req.institutionId,
      targetRoles: "parent",
    })
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  res.status(200).json({
    success: true,
    child: link.student,
    relationship: link.relationship,
    attendance: attendance.map(formatAttendanceRecord),
    lectures,
    notices,
  });
});
