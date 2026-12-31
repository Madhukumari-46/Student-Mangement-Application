import express from "express";
import {
  getChildSummary,
  getLinkedChildren,
} from "../controller/parentController.js";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth.js";
import { requireTenant } from "../middlewares/tenant.js";

const router = express.Router();

router.use(isAuthenticated, requireTenant, authorizeRoles("parent"));
router.get("/children", getLinkedChildren);
router.get("/children/:studentId/summary", getChildSummary);

export default router;
