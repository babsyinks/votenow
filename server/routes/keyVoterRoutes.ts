import express, { Router } from "express";

import * as keyDeliveryController from "../controllers/keyDeliveryController";
import * as keyVoterController from "../controllers/keyVoterController";
import { checkAuthorizationStatus } from "../middleware/auth";
import { uploadVoterFile } from "../middleware/uploadVoterFile";

const router: Router = express.Router();
router.use(express.json());
router.use(checkAuthorizationStatus);

router
  .route("/")
  .get(keyVoterController.getKeyVoters)
  .post(keyVoterController.addKeyVoter)
  .delete(keyVoterController.removeKeyVoter);

// The file is only read after the check, so the election's id goes in the query.
router.post(
  "/import",
  uploadVoterFile.single("file"),
  keyVoterController.importKeyVoters,
);

router.get("/history", keyVoterController.getHistory);

router.post("/send", keyDeliveryController.sendKeys);

router.post("/file", keyDeliveryController.downloadKeys);

router.post("/whatsapp", keyDeliveryController.shareKeyOnWhatsApp);

export default router;
