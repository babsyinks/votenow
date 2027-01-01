import express, { Router } from "express";

import * as messageReportController from "../controllers/messageReportController";
import { checkReportSecret } from "../middleware/checkReportSecret";

const router: Router = express.Router();
router.use(checkReportSecret);
router.use(express.json());

router.post("/email", messageReportController.saveEmailReport);

router.post("/sms", messageReportController.saveSmsReport);

export default router;
