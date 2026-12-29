import express, { Router } from "express";

import * as electionManagementController from "../controllers/electionManagementController";
import * as electionSettingsController from "../controllers/electionSettingsController";
import { checkAdminStatus } from "../middleware/auth";

const router: Router = express.Router();
router.use(express.json());

router
  .route("/")
  .all(checkAdminStatus)
  .get(electionManagementController.listElections)
  .delete(electionManagementController.deleteAllElections);

router.patch(
  "/:electionId/key-channels",
  checkAdminStatus,
  electionSettingsController.setKeyChannels,
);

export default router;
