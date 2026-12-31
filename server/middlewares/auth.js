import ErrorHandler from "./error.js";
import jwt from "jsonwebtoken";
import { User } from "../models/userSchema.js";
import { hasPermission } from "../utils/permissions.js";
import { catchAsyncErrors } from "./catchAsyncErrors.js";

export const isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) {
    return next(new ErrorHandler("User is not authenticated!", 401));
  }
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch {
    return next(new ErrorHandler("Session expired. Please login again!", 401));
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new ErrorHandler("User not found!", 401));
  }
  if (user.isActive === false) {
    return next(
      new ErrorHandler("Your account has been deactivated by admin.", 403)
    );
  }

  req.user = user;
  req.institutionId = user.institutionId || null;
  next();
});

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `Role '${req.user?.role || "unknown"}' is not allowed here!`,
          403
        )
      );
    }
    next();
  };
};

export const authorizePermissions = (...required) => {
  return (req, res, next) => {
    if (!hasPermission(req.user, required)) {
      return next(
        new ErrorHandler("Insufficient permissions for this action!", 403)
      );
    }
    next();
  };
};
