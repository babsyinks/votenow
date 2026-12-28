import express, { Router } from "express";

import * as organizationManagementController from "../controllers/organizationManagementController";
import { checkAdminStatus } from "../middleware/auth";

const router: Router = express.Router();

router.get(
  "/",
  checkAdminStatus,
  organizationManagementController.listOrganizations,
);

export default router;
