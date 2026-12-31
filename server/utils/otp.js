import crypto from "crypto";

export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;

export const generateNumericOtp = () =>
  String(crypto.randomInt(100000, 1000000));

export const hashOtp = (otp) =>
  crypto.createHash("sha256").update(String(otp)).digest("hex");

export const generateTokenId = (bytes = 24) =>
  crypto.randomBytes(bytes).toString("hex");

export const verifyOtpMatch = (plainOtp, storedHash) => {
  const incoming = hashOtp(plainOtp);
  const a = Buffer.from(incoming, "hex");
  const b = Buffer.from(String(storedHash || ""), "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};
