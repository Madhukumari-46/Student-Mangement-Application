import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Institution } from "../models/institutionSchema.js";
import { Otp } from "../models/otpSchema.js";
import { ParentStudentRelationship } from "../models/parentLinkSchema.js";
import { User } from "../models/userSchema.js";
import { sendOtpEmail } from "../utils/mailer.js";
import {
  OTP_MAX_ATTEMPTS,
  OTP_TTL_MINUTES,
  generateNumericOtp,
  hashOtp,
  verifyOtpMatch,
} from "../utils/otp.js";
import { issueAuthSession } from "../utils/tokens.js";

const normalizeContact = (value) => String(value || "").trim().toLowerCase();

const findVerifiedSchoolStudent = async ({
  institutionCode,
  admissionNumber,
  contact,
  next,
}) => {
  const institution = await Institution.findOne({
    code: institutionCode.toUpperCase(),
    isActive: true,
  });
  if (!institution) {
    next(new ErrorHandler("Institution not found!", 404));
    return null;
  }
  if (institution.type !== "school") {
    next(new ErrorHandler("Parent portal is available only for schools!", 403));
    return null;
  }
  const student = await User.findOne({
    institutionId: institution._id,
    role: "student",
    externalId: admissionNumber.toUpperCase(),
  });
  if (!student) {
    next(new ErrorHandler("Student admission number not found!", 404));
    return null;
  }
  const incoming = normalizeContact(contact);
  const matchesEmail = student.email.toLowerCase() === incoming;
  const matchesPhone = String(student.phone) === incoming.replace(/\D/g, "");
  if (!matchesEmail && !matchesPhone) {
    next(
      new ErrorHandler(
        "Contact does not match registered email or mobile for this student!",
        403
      )
    );
    return null;
  }
  return { institution, student };
};

export const requestParentOtp = catchAsyncErrors(async (req, res, next) => {
  const found = await findVerifiedSchoolStudent({ ...req.body, next });
  if (!found) return;
  const { institution, student } = found;
  const identifier = `${institution.code}:${student.externalId}`;
  const code = generateNumericOtp();

  await Otp.deleteMany({ identifier, purpose: "parent_link" });
  await Otp.create({
    identifier,
    purpose: "parent_link",
    codeHash: hashOtp(code),
    meta: { studentId: student._id, institutionId: institution._id },
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
  });

  const mailResult = await sendOtpEmail({
    to: student.email,
    otp: code,
    purpose: "parent_link",
  });
  res.status(200).json({
    success: true,
    message: "OTP sent to the registered contact email for verification.",
    ...(mailResult.devMode && process.env.NODE_ENV !== "production"
      ? { devOtp: code }
      : {}),
  });
});

export const registerParent = catchAsyncErrors(async (req, res, next) => {
  const found = await findVerifiedSchoolStudent({ ...req.body, next });
  if (!found) return;
  const { institution, student } = found;
  const identifier = `${institution.code}:${student.externalId}`;
  const record = await Otp.findOne({
    identifier,
    purpose: "parent_link",
    used: false,
  }).sort({ createdAt: -1 });
  if (!record || record.expiresAt < new Date()) {
    return next(new ErrorHandler("OTP expired or missing!", 400));
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    return next(new ErrorHandler("Too many invalid OTP attempts!", 429));
  }
  if (!verifyOtpMatch(req.body.otp, record.codeHash)) {
    record.attempts += 1;
    await record.save();
    return next(new ErrorHandler("Invalid OTP code!", 400));
  }
  if (await User.findOne({ email: req.body.email.toLowerCase() })) {
    return next(new ErrorHandler("Email is already registered!", 409));
  }

  const parent = await User.create({
    name: req.body.name,
    email: req.body.email.toLowerCase(),
    phone: Number(String(req.body.phone).replace(/\D/g, "")) || 0,
    password: req.body.password,
    role: "parent",
    institutionId: institution._id,
    isVerified: true,
    avatar: {
      public_id: "default_avatar",
      url: `https://ui-avatars.com/api/?name=${encodeURIComponent(req.body.name)}&background=0f172a&color=38bdf8`,
    },
  });

  await ParentStudentRelationship.create({
    institutionId: institution._id,
    parent: parent._id,
    student: student._id,
    relationship: req.body.relationship || "Guardian",
    status: "pending",
    verifiedVia: "otp",
    verifiedAt: new Date(),
  });
  record.used = true;
  await record.save();

  await issueAuthSession(
    "Parent account verified! Awaiting school admin approval to view child records.",
    parent,
    res,
    201
  );
});
