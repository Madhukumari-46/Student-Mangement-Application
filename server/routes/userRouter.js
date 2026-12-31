import express from "express";
import {
  getStudents,
  login,
  logout,
  myProfile,
  register,
} from "../controller/userController.js";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/login", login);
router.get("/logout", isAuthenticated, logout);
router.get("/me", isAuthenticated, myProfile);
router.get("/students", isAuthenticated, authorizeRoles("teacher"), getStudents);
router.post("/register", register);

export default router;
