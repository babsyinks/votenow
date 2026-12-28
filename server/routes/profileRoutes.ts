import express, { Router } from "express";

import * as profileController from "../controllers/profileController";
import { checkAuthenticationStatus } from "../middleware/auth";
import { uploadProfilePicture } from "../middleware/uploadProfilePicture";

const router: Router = express.Router();

router.patch(
  "/",
  checkAuthenticationStatus,
  uploadProfilePicture,
  profileController.updateProfile,
);

export default router;
