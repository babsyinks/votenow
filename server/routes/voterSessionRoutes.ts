import express, { Router } from "express";

import * as voterSessionController from "../controllers/voterSessionController";
import { limitVoterSignIns } from "../middleware/limitVoterSignIns";

const router: Router = express.Router();
router.use(express.json());

router.post("/signin", limitVoterSignIns, voterSessionController.signIn);

router.get("/session", voterSessionController.getSession);

router.post("/signout", voterSessionController.signOut);

export default router;
