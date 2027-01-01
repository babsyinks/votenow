import express, { Router } from "express";

import * as ballotController from "../controllers/ballotController";
import * as contestantProfilesController from "../controllers/contestantProfilesController";
import * as electionController from "../controllers/electionController";
import * as electionSettingsController from "../controllers/electionSettingsController";
import * as electionStatisticsController from "../controllers/electionStatisticsController";
import * as voterController from "../controllers/voterController";
import { checkAuthorizationStatus } from "../middleware/auth";
import { upload } from "../middleware/uploadMedia";
import { uploadVoterFile } from "../middleware/uploadVoterFile";
import { checkVoterStatus } from "../middleware/voterAuth";

const router: Router = express.Router();
const uploadPicture = upload.single("picture");
router.use(express.json());

router
  .route("/contestants")
  .get(checkVoterStatus, contestantProfilesController.getContestants)
  .post(
    checkAuthorizationStatus,
    uploadPicture,
    electionController.addNewContestant,
  );

router.get(
  "/contestants/:contestantId/profile",
  checkVoterStatus,
  contestantProfilesController.getProfile,
);

router.get(
  "/contestants/:contestantId/manifesto",
  checkVoterStatus,
  contestantProfilesController.getManifesto,
);

// The form is only read after the check, so the election's id goes in the query.
router
  .route("/contestants/:contestantId")
  .all(checkAuthorizationStatus)
  .patch(uploadPicture, ballotController.updateContestant)
  .delete(ballotController.deleteContestant);

router
  .route("/")
  .all(checkAuthorizationStatus)
  .post(electionController.createElection)
  .patch(electionController.renameElection);

router.patch(
  "/settings",
  checkAuthorizationStatus,
  electionSettingsController.updateSettings,
);

router.patch(
  "/sign-in-method",
  checkAuthorizationStatus,
  electionSettingsController.setSignInMethod,
);

router.get(
  "/organization/:organizationId",
  checkAuthorizationStatus,
  electionController.getElections,
);

router
  .route("/positions")
  .all(checkAuthorizationStatus)
  .patch(ballotController.renamePosition)
  .delete(ballotController.deletePosition);

router.put(
  "/positions/order",
  checkAuthorizationStatus,
  ballotController.setPositionOrder,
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

router.get("/details", checkVoterStatus, electionController.getElectionDetails);

router.get(
  "/statistics",
  checkVoterStatus,
  electionStatisticsController.getElectionStatistics,
);

router.post("/vote", checkVoterStatus, electionController.castVote);

router.delete(
  "/delete",
  checkAuthorizationStatus,
  electionController.deleteElection,
);

export default router;
