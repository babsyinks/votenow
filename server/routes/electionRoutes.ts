import express, { Router } from "express";

import * as electionController from "../controllers/electionController";
import {
  checkAuthenticationStatus,
  checkAuthorizationStatus,
} from "../middleware/auth";
import { upload } from "../middleware/uploadMedia";

const router: Router = express.Router();
router.use(express.json());

router.post(
  "/contestants",
  upload.single("picture"),
  electionController.addNewContestant,
);

router.post("/", checkAuthenticationStatus, electionController.createElection);

router.get(
  "/organization/:organizationId",
  checkAuthenticationStatus,
  electionController.getElections,
);

router.post("/voters", checkAuthenticationStatus, electionController.permitVoters);

router.post(
  "/voters/import",
  checkAuthenticationStatus,
  upload.single("file"),
  electionController.importVoters,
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
