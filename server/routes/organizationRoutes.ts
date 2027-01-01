import express, { Router } from "express";

import * as organizationController from "../controllers/organizationController";
import {
  checkAdminStatus,
  checkAuthenticationStatus,
  checkAuthorizationStatus,
  checkPaidPlanStatus,
} from "../middleware/auth";

const router: Router = express.Router();
router.use(express.json());

router.post(
  "/",
  checkPaidPlanStatus,
  organizationController.createOrganization,
);
router.post(
  "/admin",
  checkAdminStatus,
  organizationController.createAdminOrganization,
);
router.get(
  "/search",
  checkAdminStatus,
  organizationController.searchOrganizations,
);

router.get(
  "/",
  checkAuthenticationStatus,
  organizationController.getOrganizations,
);

router.get(
  "/organization/:id",
  checkAuthenticationStatus,
  organizationController.getOrganization,
);

router.patch(
  "/organization/:id",
  checkAuthorizationStatus,
  organizationController.updateOrganization,
);

router.delete(
  "/organization/:id",
  checkAuthorizationStatus,
  organizationController.deleteOrganization,
);

export default router;
