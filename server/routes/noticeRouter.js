import express from "express";
import {
  createNotice,
  deleteNotice,
  listNotices,
} from "../controller/noticeController.js";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.js";
import { requireTenant } from "../middlewares/tenant.js";
import { validateBody } from "../middlewares/validate.js";
import { noticeCreateSchema } from "../utils/validators.js";

const router = express.Router();

router.get("/all", isAuthenticated, listNotices);
router.post(
  "/post",
  isAuthenticated,
  requireTenant,
  authorizeRoles("admin", "staff", "teacher"),
  validateBody(noticeCreateSchema),
  createNotice
);
router.delete(
  "/:id",
  isAuthenticated,
  requireTenant,
  authorizeRoles("admin", "staff", "teacher"),
  deleteNotice
);

export default router;
