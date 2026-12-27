import express, { Router } from "express";

import * as electionController from "../controllers/electionController";
import * as voterController from "../controllers/voterController";
import {
  checkAuthenticationStatus,
  checkAuthorizationStatus,
} from "../middleware/auth";
import { upload } from "../middleware/uploadMedia";
import { uploadVoterFile } from "../middleware/uploadVoterFile";

const router: Router = express.Router();
router.use(express.json());

router.post(
  "/contestants",
  checkAuthorizationStatus,
  upload.single("picture"),
  electionController.addNewContestant,
);

router.post("/", checkAuthorizationStatus, electionController.createElection);

router.get(
  "/organization/:organizationId",
  checkAuthorizationStatus,
  electionController.getElections,
);

router.put(
  "/positions/order",
  checkAuthorizationStatus,
  electionController.setPositionOrder,
);

router.get("/short-link/:shortLink", electionController.getElectionByShortLink);

router
  .route("/voters")
  .all(checkAuthorizationStatus)
  .get(voterController.getVoters)
  .post(voterController.permitVoters)
  .delete(voterController.removeVoter);

// The file is only read after the check, so the election's id goes in the query.
router.post(
  "/voters/import",
  checkAuthorizationStatus,
  uploadVoterFile.single("file"),
  voterController.importVoters,
);

router.get(
  "/details",
  checkAuthenticationStatus,
  electionController.getElectionDetails,
);

router.post("/vote", checkAuthenticationStatus, electionController.castVote);

router.delete(
  "/delete",
  checkAuthorizationStatus,
  electionController.deleteElection,
);

export default router;
