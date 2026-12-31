import express from "express";
import {
  login,
  logout,
  refreshSession,
  registerAdmin,
  registerFaculty,
  registerStudent,
} from "../controller/authController.js";
import {
  forgotPassword,
  resetPassword,
} from "../controller/passwordResetController.js";
import {
  registerParent,
  requestParentOtp,
} from "../controller/parentAuthController.js";
import { isAuthenticated } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import {
  adminRegisterSchema,
  facultyRegisterSchema,
  forgotPasswordSchema,
  loginSchema,
  parentRegisterSchema,
  parentRequestOtpSchema,
  resetPasswordSchema,
  studentRegisterSchema,
} from "../utils/validators.js";

const router = express.Router();

router.post("/register/student", validateBody(studentRegisterSchema), registerStudent);
router.post("/register/faculty", validateBody(facultyRegisterSchema), registerFaculty);
router.post("/register/admin", validateBody(adminRegisterSchema), registerAdmin);
router.post("/register/parent/request-otp", validateBody(parentRequestOtpSchema), requestParentOtp);
router.post("/register/parent", validateBody(parentRegisterSchema), registerParent);
router.post("/login", validateBody(loginSchema), login);
router.post("/refresh", refreshSession);
router.post("/logout", isAuthenticated, logout);
router.post("/forgot-password", validateBody(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", validateBody(resetPasswordSchema), resetPassword);

export default router;
