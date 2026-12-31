import express from "express";
import {
  createLecture,
  deleteLecture,
  getLectures,
  updateLecture,
} from "../controller/lectureController.js";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.get("/all", isAuthenticated, getLectures);
router.post("/post", isAuthenticated, authorizeRoles("teacher"), createLecture);
router.put(
  "/update/:id",
  isAuthenticated,
  authorizeRoles("teacher"),
  updateLecture
);
router.delete(
  "/delete/:id",
  isAuthenticated,
  authorizeRoles("teacher"),
  deleteLecture
);

export default router;
