import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Lecture } from "../models/lectureSchema.js";

export const createLecture = catchAsyncErrors(async (req, res, next) => {
  const {
    subject,
    topic,
    teacherName,
    room,
    date,
    startTime,
    endTime,
    notes,
    notifyBeforeMinutes,
  } = req.body;

  if (!subject || !date || !startTime || !endTime) {
    return next(
      new ErrorHandler(
        "Subject, date, start time, and end time are required!",
        400
      )
    );
  }
  if (endTime <= startTime) {
    return next(new ErrorHandler("End time must be after start time!", 400));
  }

  const lecture = await Lecture.create({
    subject,
    topic: topic || "",
    teacherName: teacherName || req.user.name,
    room: room || "TBA",
    date,
    startTime,
    endTime,
    notes: notes || "",
    notifyBeforeMinutes: Number(notifyBeforeMinutes) || 10,
    createdBy: req.user._id,
    institutionId: req.user.institutionId || null,
  });

  req.app.get("io")?.to(`inst:${req.user.institutionId}`).emit("lecture:new", lecture);

  res.status(201).json({
    success: true,
    message: "Lecture scheduled!",
    lecture,
  });
});

export const getLectures = catchAsyncErrors(async (req, res) => {
  const filter = req.user.institutionId
    ? { institutionId: req.user.institutionId }
    : {};
  const lectures = await Lecture.find(filter).sort({ date: 1, startTime: 1 });
  res.status(200).json({
    success: true,
    lectures,
  });
});

export const updateLecture = catchAsyncErrors(async (req, res, next) => {
  const lecture = await Lecture.findById(req.params.id);
  if (!lecture) {
    return next(new ErrorHandler("Lecture not found!", 404));
  }
  if (lecture.createdBy.toString() !== req.user._id.toString()) {
    return next(
      new ErrorHandler("Only the creator can update this lecture!", 403)
    );
  }

  const nextStart = req.body.startTime || lecture.startTime;
  const nextEnd = req.body.endTime || lecture.endTime;
  if (nextEnd <= nextStart) {
    return next(new ErrorHandler("End time must be after start time!", 400));
  }

  const updated = await Lecture.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: "Lecture updated!",
    lecture: updated,
  });
});

export const deleteLecture = catchAsyncErrors(async (req, res, next) => {
  const lecture = await Lecture.findById(req.params.id);
  if (!lecture) {
    return next(new ErrorHandler("Lecture not found!", 404));
  }
  if (lecture.createdBy.toString() !== req.user._id.toString()) {
    return next(
      new ErrorHandler("Only the creator can delete this lecture!", 403)
    );
  }
  await lecture.deleteOne();
  res.status(200).json({
    success: true,
    message: "Lecture deleted!",
  });
});
