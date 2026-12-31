import express from "express";
import {
  createStaffAccount,
  getAdminOverview,
  listParentLinks,
  listTenantUsers,
  setUserActiveStatus,
  updateParentLinkStatus,
} from "../controller/adminController.js";
import { authorizePermissions, isAuthenticated } from "../middlewares/auth.js";
import { requireTenant } from "../middlewares/tenant.js";
import { validateBody } from "../middlewares/validate.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { staffCreateSchema } from "../utils/validators.js";

const router = express.Router();

router.use(isAuthenticated, requireTenant);

router.get("/overview", authorizePermissions(PERMISSIONS.VIEW_REPORTS), getAdminOverview);
router.get("/users", authorizePermissions(PERMISSIONS.MANAGE_USERS), listTenantUsers);
router.patch(
  "/users/:id/status",
  authorizePermissions(PERMISSIONS.MANAGE_USERS),
  setUserActiveStatus
);
router.post(
  "/staff",
  authorizePermissions(PERMISSIONS.MANAGE_USERS),
  validateBody(staffCreateSchema),
  createStaffAccount
);
router.get(
  "/parent-links",
  authorizePermissions(PERMISSIONS.MANAGE_PARENTS),
  listParentLinks
);
router.patch(
  "/parent-links/:id",
  authorizePermissions(PERMISSIONS.MANAGE_PARENTS),
  updateParentLinkStatus
);

export default router;
