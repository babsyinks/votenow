import express, { Router } from "express";

import * as organizationManagementController from "../controllers/organizationManagementController";
import { checkAdminStatus } from "../middleware/auth";

const router: Router = express.Router();
router.use(express.json());

router.get(
  "/",
  checkAdminStatus,
  organizationManagementController.listOrganizations,
);

router.post(
  "/:organizationId/sms-credits",
  checkAdminStatus,
  organizationManagementController.addSmsCredits,
);

export default router;
