import express, { Router } from "express";

import * as userManagementController from "../controllers/userManagementController";
import { checkAdminStatus } from "../middleware/auth";

const router: Router = express.Router();
router.use(express.json());

router.get("/search", checkAdminStatus, userManagementController.searchUsers);

router.patch(
  "/:userId/plan",
  checkAdminStatus,
  userManagementController.changePlan,
);

router.put(
  "/:userId/organizations/:organizationId",
  checkAdminStatus,
  userManagementController.setOrganizationRole,
);

export default router;
