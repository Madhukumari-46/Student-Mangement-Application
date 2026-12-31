import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { AuditLog } from "../models/auditLogSchema.js";
import { Otp } from "../models/otpSchema.js";
import { User } from "../models/userSchema.js";
import { sendOtpEmail } from "../utils/mailer.js";
import {
  OTP_MAX_ATTEMPTS,
  OTP_TTL_MINUTES,
  generateNumericOtp,
  hashOtp,
  verifyOtpMatch,
} from "../utils/otp.js";

export const forgotPassword = catchAsyncErrors(async (req, res) => {
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email });
  let devOtp;

  if (user) {
    const code = generateNumericOtp();
    await Otp.deleteMany({ identifier: email, purpose: "password_reset" });
    await Otp.create({
      identifier: email,
      purpose: "password_reset",
      codeHash: hashOtp(code),
      expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
    });
    const mailResult = await sendOtpEmail({
      to: email,
      otp: code,
      purpose: "password_reset",
    });
    if (mailResult.devMode && process.env.NODE_ENV !== "production") {
      devOtp = code;
    }
  }

  res.status(200).json({
    success: true,
    message: "If an account exists for this email, a 6-digit OTP has been sent.",
    ...(devOtp ? { devOtp } : {}),
  });
});

export const resetPassword = catchAsyncErrors(async (req, res, next) => {
  const email = req.body.email.toLowerCase();
  const record = await Otp.findOne({
    identifier: email,
    purpose: "password_reset",
    used: false,
  }).sort({ createdAt: -1 });

  if (!record || record.expiresAt < new Date()) {
    return next(new ErrorHandler("OTP expired or not found!", 400));
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    return next(new ErrorHandler("Too many invalid OTP attempts!", 429));
  }
  if (!verifyOtpMatch(req.body.otp, record.codeHash)) {
    record.attempts += 1;
    await record.save();
    return next(new ErrorHandler("Invalid OTP code!", 400));
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) return next(new ErrorHandler("User not found!", 404));

  user.password = req.body.newPassword;
  user.refreshTokenHash = null;
  await user.save();

  record.used = true;
  await record.save();

  await AuditLog.create({
    institutionId: user.institutionId,
    actor: user._id,
    action: "password_reset_otp",
    targetModel: "User",
    targetId: user._id.toString(),
  });

  res.status(200).json({
    success: true,
    message: "Password reset successful! Please login.",
  });
});
