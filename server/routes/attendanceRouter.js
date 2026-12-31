import express from "express";
import {
  deleteSubjectAttendance,
  getMyAttendance,
  getStudentAttendance,
  markAttendance,
  updateTargetPercentage,
  upsertSubjectAttendance,
} from "../controller/attendanceController.js";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.get("/me", isAuthenticated, getMyAttendance);
router.get(
  "/student/:studentId",
  isAuthenticated,
  authorizeRoles("teacher"),
  getStudentAttendance
);
router.post("/upsert", isAuthenticated, upsertSubjectAttendance);
router.post("/mark", isAuthenticated, markAttendance);
router.put("/target/:id", isAuthenticated, updateTargetPercentage);
router.delete("/delete/:id", isAuthenticated, deleteSubjectAttendance);

export default router;
