import express, { Router } from "express";

import * as electionManagementController from "../controllers/electionManagementController";
import { checkAdminStatus } from "../middleware/auth";

const router: Router = express.Router();

router
  .route("/")
  .all(checkAdminStatus)
  .get(electionManagementController.listElections)
  .delete(electionManagementController.deleteAllElections);

export default router;
