import express, { Router } from "express";

import authRoutes from "./authRoutes";
import dashboardRoutes from "./dashboardRoutes";
import electionManagementRoutes from "./electionManagementRoutes";
import electionRoutes from "./electionRoutes";
import keyVoterRoutes from "./keyVoterRoutes";
import messageReportRoutes from "./messageReportRoutes";
import oAuthRoutes from "./oauthRoutes";
import organizationManagementRoutes from "./organizationManagementRoutes";
import organizationRoutes from "./organizationRoutes";
import profileRoutes from "./profileRoutes";
import refreshTokenRoute from "./refreshTokenRoute";
import timerRoutes from "./timerRoutes";
import userManagementRoutes from "./userManagementRoutes";
import voterSessionRoutes from "./voterSessionRoutes";

const router: Router = express.Router();

router.use("/admin/elections", electionManagementRoutes);
router.use("/admin/organizations", organizationManagementRoutes);
router.use("/admin/users", userManagementRoutes);
router.use("/auth", authRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/oauth", oAuthRoutes);
router.use("/election/key-voters", keyVoterRoutes);
router.use("/election", electionRoutes);
router.use("/message-reports", messageReportRoutes);
router.use("/organization", organizationRoutes);
router.use("/profile", profileRoutes);
router.use("/timer", timerRoutes);
router.use("/token", refreshTokenRoute);
router.use("/voter", voterSessionRoutes);

export default router;
