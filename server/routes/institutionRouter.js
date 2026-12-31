import express from "express";
import {
  createRosterRecord,
  getMyInstitution,
  listPublicInstitutions,
  listRoster,
  updateMyInstitution,
} from "../controller/institutionController.js";
import { authorizePermissions, isAuthenticated } from "../middlewares/auth.js";
import { requireTenant } from "../middlewares/tenant.js";
import { validateBody } from "../middlewares/validate.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { rosterCreateSchema } from "../utils/validators.js";

const router = express.Router();

router.get("/public", listPublicInstitutions);
router.get("/me", isAuthenticated, getMyInstitution);
router.put(
  "/me",
  isAuthenticated,
  requireTenant,
  authorizePermissions(PERMISSIONS.MANAGE_INSTITUTION),
  updateMyInstitution
);
router.get(
  "/roster",
  isAuthenticated,
  requireTenant,
  authorizePermissions(PERMISSIONS.MANAGE_ROSTER),
  listRoster
);
router.post(
  "/roster",
  isAuthenticated,
  requireTenant,
  authorizePermissions(PERMISSIONS.MANAGE_ROSTER),
  validateBody(rosterCreateSchema),
  createRosterRecord
);

export default router;
