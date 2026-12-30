import express, { Router } from "express";

import * as authController from "../controllers/authController";
import { limitSignupCodes } from "../middleware/limitSignupCodes";

const router: Router = express.Router();
router.use(express.json());

router.post(
  "/request-signup-code",
  limitSignupCodes,
  authController.requestSignUpCode,
);

router.post("/verify-signup-code", authController.verifySignUpCode);

router.post("/register", authController.register);

router.post("/signin", authController.signin);

router.post("/forgot-password", authController.forgotPassword);

router.post("/reset-password", authController.resetPassword);

router.post("/signout", authController.signout);

export default router;
