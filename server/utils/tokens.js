import jwt from "jsonwebtoken";
import { hashOtp } from "./otp.js";

const isProd = () => process.env.NODE_ENV === "production";

export const getCookieOptions = (days) => ({
  expires: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
  httpOnly: true,
  sameSite: isProd() ? "none" : "lax",
  secure: isProd(),
});

export const signAccessToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      role: user.role,
      institutionId: user.institutionId || null,
    },
    process.env.JWT_SECRET_KEY,
    { expiresIn: process.env.JWT_EXPIRES || "1d" }
  );

export const signRefreshToken = (user) =>
  jwt.sign(
    { id: user._id, type: "refresh" },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET_KEY,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" }
  );

export const getDashboardRoute = (role) => {
  switch (role) {
    case "student":
      return "/student";
    case "parent":
      return "/parent";
    case "teacher":
      return "/faculty";
    case "admin":
    case "staff":
      return "/admin";
    default:
      return "/login";
  }
};

export const issueAuthSession = async (message, user, res, statusCode = 200) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashOtp(refreshToken);
  await user.save({ validateBeforeSave: false });

  const cookieDays = Number(process.env.COOKIE_EXPIRE) || 7;
  const safeUser = user.toObject ? user.toObject() : { ...user };
  delete safeUser.password;
  delete safeUser.refreshTokenHash;

  res
    .status(statusCode)
    .cookie("token", accessToken, getCookieOptions(1))
    .cookie("refreshToken", refreshToken, getCookieOptions(cookieDays))
    .json({
      success: true,
      message,
      user: safeUser,
      token: accessToken,
      redirectTo: getDashboardRoute(safeUser.role),
    });
};

export const clearAuthCookies = (res) => {
  const expired = { expires: new Date(0), httpOnly: true, sameSite: isProd() ? "none" : "lax", secure: isProd() };
  res.cookie("token", "", expired).cookie("refreshToken", "", expired);
};
