import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Institution } from "../models/institutionSchema.js";
import { StudentIDCard } from "../models/studentIdCardSchema.js";
import { generateTokenId } from "../utils/otp.js";

export const getMyIdCard = catchAsyncErrors(async (req, res, next) => {
  if (!req.user.institutionId) {
    return next(new ErrorHandler("Student must belong to an institution!", 400));
  }
  const institution = await Institution.findById(req.user.institutionId).select(
    "name code type logoUrl academicSession"
  );
  if (!institution) return next(new ErrorHandler("Institution not found!", 404));

  let card = await StudentIDCard.findOne({ student: req.user._id });
  if (!card) {
    const validUntil = new Date();
    validUntil.setFullYear(validUntil.getFullYear() + 1);
    const shortCode = (req.user.externalId || req.user._id.toString().slice(-6))
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "");
    card = await StudentIDCard.create({
      institutionId: institution._id,
      student: req.user._id,
      cardNumber: `${institution.code}-${shortCode}`,
      verificationToken: generateTokenId(24),
      academicYear: institution.academicSession || "2026-27",
      validUntil,
    });
  }

  res.status(200).json({
    success: true,
    card,
    institution,
    student: {
      name: req.user.name,
      externalId: req.user.externalId,
      classLevel: req.user.classLevel,
      section: req.user.section,
      department: req.user.department,
      semester: req.user.semester,
      avatar: req.user.avatar,
    },
  });
});

export const verifyIdCardToken = catchAsyncErrors(async (req, res, next) => {
  const card = await StudentIDCard.findOne({
    verificationToken: req.params.token,
  })
    .populate("institutionId", "name code type logoUrl")
    .populate("student", "name externalId classLevel department semester");

  if (!card) {
    return next(new ErrorHandler("Invalid or unknown ID verification token!", 404));
  }

  const isExpired = card.validUntil < new Date();
  res.status(200).json({
    success: true,
    valid: card.status === "active" && !isExpired,
    verification: {
      cardNumber: card.cardNumber,
      status: isExpired ? "expired" : card.status,
      academicYear: card.academicYear,
      validUntil: card.validUntil,
      institutionName: card.institutionId?.name,
      institutionType: card.institutionId?.type,
      studentName: card.student?.name,
      studentId: card.student?.externalId,
      level: card.student?.classLevel || card.student?.department || "",
    },
  });
});

export const updateIdCardStatus = catchAsyncErrors(async (req, res, next) => {
  const { status } = req.body;
  if (!["active", "revoked", "replacement_requested"].includes(status)) {
    return next(new ErrorHandler("Invalid ID card status!", 400));
  }
  const card = await StudentIDCard.findOne({
    _id: req.params.id,
    institutionId: req.institutionId,
  });
  if (!card) return next(new ErrorHandler("ID card not found!", 404));
  card.status = status;
  await card.save();
  res.status(200).json({ success: true, message: `ID card marked ${status}!`, card });
});
