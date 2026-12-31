import jwt from "jsonwebtoken";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { AuditLog } from "../models/auditLogSchema.js";
import { Institution } from "../models/institutionSchema.js";
import { RosterRecord } from "../models/rosterRecordSchema.js";
import { User } from "../models/userSchema.js";
import { verifyOtpMatch } from "../utils/otp.js";
import { clearAuthCookies, issueAuthSession } from "../utils/tokens.js";

const buildDefaultAvatar = (name) => ({
  public_id: "default_avatar",
  url: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1e293b&color=e2e8f0`,
});

const claimRosterAccount = async ({
  institutionCode,
  externalId,
  recordType,
  role,
  body,
  next,
}) => {
  const institution = await Institution.findOne({
    code: institutionCode.toUpperCase(),
    isActive: true,
  });
  if (!institution) {
    next(new ErrorHandler("Institution not found or inactive!", 404));
    return null;
  }
  const roster = await RosterRecord.findOne({
    institutionId: institution._id,
    recordType,
    externalId: externalId.toUpperCase(),
    isActive: true,
  });
  if (!roster) {
    next(new ErrorHandler(`Invalid ${recordType} ID for this institution!`, 400));
    return null;
  }
  if (roster.claimedBy) {
    next(new ErrorHandler(`This ${recordType} ID is already registered!`, 409));
    return null;
  }
  const existing = await User.findOne({ email: body.email.toLowerCase() });
  if (existing) {
    next(new ErrorHandler("Email is already registered!", 409));
    return null;
  }

  const user = await User.create({
    name: body.name,
    email: body.email.toLowerCase(),
    phone: Number(String(body.phone).replace(/\D/g, "")) || 0,
    password: body.password,
    role,
    institutionId: institution._id,
    externalId: roster.externalId,
    classLevel: roster.classLevel,
    section: roster.section,
    department: roster.department,
    semester: roster.semester,
    isVerified: true,
    avatar: buildDefaultAvatar(body.name),
  });

  roster.claimedBy = user._id;
  await roster.save();
  await AuditLog.create({
    institutionId: institution._id,
    actor: user._id,
    action: `${role}_registered`,
    targetModel: "User",
    targetId: user._id.toString(),
  });
  return user;
};

export const registerStudent = catchAsyncErrors(async (req, res, next) => {
  const user = await claimRosterAccount({
    institutionCode: req.body.institutionCode,
    externalId: req.body.studentId,
    recordType: "student",
    role: "student",
    body: req.body,
    next,
  });
  if (user) await issueAuthSession("Student account registered!", user, res, 201);
});

export const registerFaculty = catchAsyncErrors(async (req, res, next) => {
  const user = await claimRosterAccount({
    institutionCode: req.body.institutionCode,
    externalId: req.body.facultyId,
    recordType: "faculty",
    role: "teacher",
    body: req.body,
    next,
  });
  if (user) await issueAuthSession("Faculty account registered!", user, res, 201);
});

export const registerAdmin = catchAsyncErrors(async (req, res, next) => {
  const configuredSecret = process.env.ADMIN_INVITE_SECRET;
  if (!configuredSecret || req.body.inviteSecret !== configuredSecret) {
    return next(
      new ErrorHandler("Invalid or unconfigured admin invitation secret!", 403)
    );
  }
  const user = await claimRosterAccount({
    institutionCode: req.body.institutionCode,
    externalId: req.body.adminId,
    recordType: "admin",
    role: "admin",
    body: req.body,
    next,
  });
  if (user) await issueAuthSession("Admin account provisioned!", user, res, 201);
});

export const login = catchAsyncErrors(async (req, res, next) => {
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email }).select("+password +refreshTokenHash");
  if (!user || !(await user.comparePassword(req.body.password))) {
    return next(new ErrorHandler("Invalid email or password!", 401));
  }
  if (user.isActive === false) {
    return next(new ErrorHandler("Account is deactivated. Contact admin.", 403));
  }
  await issueAuthSession("Login successful!", user, res, 200);
});

export const refreshSession = catchAsyncErrors(async (req, res, next) => {
  const token = req.cookies?.refreshToken;
  if (!token) return next(new ErrorHandler("Refresh token missing!", 401));
  let decoded;
  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET_KEY
    );
  } catch {
    return next(new ErrorHandler("Refresh token expired!", 401));
  }
  const user = await User.findById(decoded.id).select("+refreshTokenHash");
  if (!user || !user.refreshTokenHash || !verifyOtpMatch(token, user.refreshTokenHash)) {
    return next(new ErrorHandler("Invalid refresh session!", 401));
  }
  await issueAuthSession("Session refreshed!", user, res, 200);
});

export const logout = catchAsyncErrors(async (req, res) => {
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { refreshTokenHash: null });
  }
  clearAuthCookies(res);
  res.status(200).json({ success: true, message: "Logged out successfully!" });
});
