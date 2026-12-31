import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { AuditLog } from "../models/auditLogSchema.js";
import { Lecture } from "../models/lectureSchema.js";
import { Notice } from "../models/noticeSchema.js";
import { ParentStudentRelationship } from "../models/parentLinkSchema.js";
import { User } from "../models/userSchema.js";
import { DEFAULT_STAFF_PERMISSIONS } from "../utils/permissions.js";

export const getAdminOverview = catchAsyncErrors(async (req, res) => {
  const tenant = { institutionId: req.institutionId };
  const [students, teachers, parents, staff, pendingLinks, lectures, notices] =
    await Promise.all([
      User.countDocuments({ ...tenant, role: "student" }),
      User.countDocuments({ ...tenant, role: "teacher" }),
      User.countDocuments({ ...tenant, role: "parent" }),
      User.countDocuments({ ...tenant, role: "staff" }),
      ParentStudentRelationship.countDocuments({ ...tenant, status: "pending" }),
      Lecture.countDocuments(tenant),
      Notice.countDocuments(tenant),
    ]);
  res.status(200).json({
    success: true,
    stats: { students, teachers, parents, staff, pendingLinks, lectures, notices },
  });
});

export const listTenantUsers = catchAsyncErrors(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const filter = { institutionId: req.institutionId };
  if (req.query.role) filter.role = req.query.role;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-refreshTokenHash")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);
  res.status(200).json({ success: true, users, total, page, limit });
});

export const setUserActiveStatus = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findOne({
    _id: req.params.id,
    institutionId: req.institutionId,
  });
  if (!user) return next(new ErrorHandler("User not found in institution!", 404));
  if (user._id.toString() === req.user._id.toString()) {
    return next(new ErrorHandler("You cannot deactivate your own account!", 400));
  }
  user.isActive = Boolean(req.body.isActive);
  if (!user.isActive) user.refreshTokenHash = null;
  await user.save({ validateBeforeSave: false });
  await AuditLog.create({
    institutionId: req.institutionId,
    actor: req.user._id,
    action: user.isActive ? "user_activated" : "user_deactivated",
    targetModel: "User",
    targetId: user._id.toString(),
  });
  res.status(200).json({
    success: true,
    message: `Account ${user.isActive ? "activated" : "deactivated"}!`,
    user,
  });
});

export const createStaffAccount = catchAsyncErrors(async (req, res, next) => {
  const email = req.body.email.toLowerCase();
  if (await User.findOne({ email })) {
    return next(new ErrorHandler("Email already registered!", 409));
  }
  const permissions =
    req.body.permissions?.length > 0
      ? req.body.permissions
      : DEFAULT_STAFF_PERMISSIONS[req.body.staffType] || [];

  const staff = await User.create({
    name: req.body.name,
    email,
    phone: Number(String(req.body.phone).replace(/\D/g, "")) || 0,
    password: req.body.password,
    role: "staff",
    staffType: req.body.staffType,
    permissions,
    institutionId: req.institutionId,
    isVerified: true,
    avatar: {
      public_id: "default_avatar",
      url: `https://ui-avatars.com/api/?name=${encodeURIComponent(req.body.name)}&background=312e81&color=e0e7ff`,
    },
  });
  await AuditLog.create({
    institutionId: req.institutionId,
    actor: req.user._id,
    action: "staff_created",
    targetModel: "User",
    targetId: staff._id.toString(),
    meta: { staffType: staff.staffType, permissions },
  });
  res.status(201).json({ success: true, message: "Staff account created!", staff });
});

export const listParentLinks = catchAsyncErrors(async (req, res) => {
  const links = await ParentStudentRelationship.find({
    institutionId: req.institutionId,
  })
    .populate("parent", "name email phone isActive")
    .populate("student", "name email externalId classLevel section")
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, links });
});

export const updateParentLinkStatus = catchAsyncErrors(async (req, res, next) => {
  const { status } = req.body;
  if (!["approved", "revoked", "pending"].includes(status)) {
    return next(new ErrorHandler("Invalid link status!", 400));
  }
  const link = await ParentStudentRelationship.findOne({
    _id: req.params.id,
    institutionId: req.institutionId,
  });
  if (!link) return next(new ErrorHandler("Parent link not found!", 404));
  link.status = status;
  await link.save();
  await AuditLog.create({
    institutionId: req.institutionId,
    actor: req.user._id,
    action: `parent_link_${status}`,
    targetModel: "ParentStudentRelationship",
    targetId: link._id.toString(),
  });
  res.status(200).json({ success: true, message: `Parent link ${status}!`, link });
});
