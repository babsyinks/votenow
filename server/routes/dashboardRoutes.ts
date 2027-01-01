import express, { Router } from "express";

import * as dashboardController from "../controllers/dashboardController";
import { checkAuthenticationStatus } from "../middleware/auth";

const router: Router = express.Router();

router.get("/", checkAuthenticationStatus, dashboardController.getDashboard);

router.get(
  "/management-access",
  checkAuthenticationStatus,
  dashboardController.getManagementAccess,
);

export default router;
