import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { AuditLog } from "../models/auditLogSchema.js";
import { Institution } from "../models/institutionSchema.js";
import { RosterRecord } from "../models/rosterRecordSchema.js";

export const listPublicInstitutions = catchAsyncErrors(async (req, res) => {
  const institutions = await Institution.find({ isActive: true })
    .select("name code type levels")
    .sort({ name: 1 });
  res.status(200).json({ success: true, institutions });
});

export const getMyInstitution = catchAsyncErrors(async (req, res, next) => {
  if (!req.user.institutionId) {
    return res.status(200).json({ success: true, institution: null });
  }
  const institution = await Institution.findById(req.user.institutionId);
  if (!institution) {
    return next(new ErrorHandler("Institution not found!", 404));
  }
  res.status(200).json({ success: true, institution });
});

export const updateMyInstitution = catchAsyncErrors(async (req, res, next) => {
  const allowed = [
    "name",
    "address",
    "contactEmail",
    "logoUrl",
    "academicSession",
    "attendanceThreshold",
    "gradingSystem",
    "communicationPolicy",
    "levels",
  ];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const institution = await Institution.findByIdAndUpdate(
    req.institutionId,
    updates,
    { new: true, runValidators: true }
  );
  if (!institution) return next(new ErrorHandler("Institution not found!", 404));
  await AuditLog.create({
    institutionId: req.institutionId,
    actor: req.user._id,
    action: "institution_updated",
    targetModel: "Institution",
    targetId: institution._id.toString(),
  });
  res.status(200).json({ success: true, message: "Institution updated!", institution });
});

export const listRoster = catchAsyncErrors(async (req, res) => {
  const filter = { institutionId: req.institutionId };
  if (req.query.recordType) filter.recordType = req.query.recordType;
  const roster = await RosterRecord.find(filter)
    .populate("claimedBy", "name email isActive")
    .sort({ createdAt: -1 })
    .limit(200);
  res.status(200).json({ success: true, roster });
});

export const createRosterRecord = catchAsyncErrors(async (req, res, next) => {
  const externalId = req.body.externalId.toUpperCase();
  const exists = await RosterRecord.findOne({
    institutionId: req.institutionId,
    recordType: req.body.recordType,
    externalId,
  });
  if (exists) {
    return next(new ErrorHandler("ID already exists in institution roster!", 409));
  }
  const record = await RosterRecord.create({
    ...req.body,
    externalId,
    email: req.body.email.toLowerCase(),
    institutionId: req.institutionId,
  });
  await AuditLog.create({
    institutionId: req.institutionId,
    actor: req.user._id,
    action: "roster_created",
    targetModel: "RosterRecord",
    targetId: record._id.toString(),
    meta: { recordType: record.recordType, externalId },
  });
  res.status(201).json({ success: true, message: "Roster ID created!", record });
});
