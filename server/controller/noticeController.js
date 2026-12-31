import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Notice } from "../models/noticeSchema.js";

export const listNotices = catchAsyncErrors(async (req, res) => {
  const filter = req.user.institutionId
    ? { institutionId: req.user.institutionId }
    : {};
  if (!["admin", "staff"].includes(req.user.role)) {
    filter.targetRoles = req.user.role;
  }
  if (req.query.category) filter.category = req.query.category;

  const notices = await Notice.find(filter)
    .populate("createdBy", "name role")
    .sort({ createdAt: -1 })
    .limit(100);
  res.status(200).json({ success: true, notices });
});

export const createNotice = catchAsyncErrors(async (req, res) => {
  const notice = await Notice.create({
    institutionId: req.institutionId,
    title: req.body.title,
    body: req.body.body,
    category: req.body.category || "general",
    priority: req.body.priority || "normal",
    targetRoles:
      req.body.targetRoles?.length > 0
        ? req.body.targetRoles
        : ["student", "parent", "teacher", "staff", "admin"],
    eventDate: req.body.eventDate || null,
    expiresAt: req.body.expiresAt || null,
    createdBy: req.user._id,
  });
  req.app.get("io")?.to(`inst:${req.institutionId}`).emit("notice:new", notice);
  res.status(201).json({ success: true, message: "Notice published!", notice });
});

export const deleteNotice = catchAsyncErrors(async (req, res, next) => {
  const notice = await Notice.findOne({
    _id: req.params.id,
    institutionId: req.institutionId,
  });
  if (!notice) return next(new ErrorHandler("Notice not found!", 404));
  const isOwner = notice.createdBy.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return next(new ErrorHandler("Not allowed to delete this notice!", 403));
  }
  await notice.deleteOne();
  res.status(200).json({ success: true, message: "Notice deleted!" });
});
