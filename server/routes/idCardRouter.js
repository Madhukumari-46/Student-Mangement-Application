import express from "express";
import {
  getMyIdCard,
  updateIdCardStatus,
  verifyIdCardToken,
} from "../controller/idCardController.js";
import {
  authorizePermissions,
  authorizeRoles,
  isAuthenticated,
} from "../middlewares/auth.js";
import { requireTenant } from "../middlewares/tenant.js";
import { PERMISSIONS } from "../utils/permissions.js";

const router = express.Router();

router.get("/verify/:token", verifyIdCardToken);
router.get("/me", isAuthenticated, authorizeRoles("student"), getMyIdCard);
router.patch(
  "/:id/status",
  isAuthenticated,
  requireTenant,
  authorizePermissions(PERMISSIONS.MANAGE_USERS),
  updateIdCardStatus
);

export default router;
