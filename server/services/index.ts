/* eslint-disable import/order */
import {
  Votes,
  Contestants,
  Timer,
  User,
  Code,
  Organization,
  UserOrganization,
  Election,
  ElectionVoter,
} from "../models";

import createVotesService from "../services/votesService";
import createContestantsService from "./contestantsService";
import createTimerService from "./timerService";
import createCodeService from "./codeService";
import createUserService from "./userService";
import createBallotService from "./ballotService";
import createElectionService from "./electionService";
import createElectionManagementService from "./electionManagementService";
import createElectionSettingsService from "./electionSettingsService";
import createElectionVotersService from "./electionVotersService";
import createOrganizationManagementService from "./organizationManagementService";
import createOrganizationService from "./organizationService";
import createDashboardService from "./dashboardService";
import createUserManagementService from "./userManagementService";

export const votesService = createVotesService(Votes);
export const contestantsService = createContestantsService(Contestants);
export const timerService = createTimerService(Timer);
export const codeService = createCodeService(Code);
export const userService = createUserService(User);
export const electionVotersService = createElectionVotersService(ElectionVoter);
export const electionSettingsService = createElectionSettingsService({
  ElectionModel: Election,
  timerService,
});
export const electionService = createElectionService({
  electionSettingsService,
  electionVotersService,
  votesService,
  contestantsService,
  timerService,
  ElectionModel: Election,
});
export const ballotService = createBallotService({
  ElectionModel: Election,
  ContestantsModel: Contestants,
  VotesModel: Votes,
});
export const electionManagementService = createElectionManagementService({
  ElectionModel: Election,
  OrganizationModel: Organization,
  TimerModel: Timer,
  VotesModel: Votes,
});
export const organizationService = createOrganizationService(
  Organization,
  UserOrganization,
  Election,
  Votes,
);
export const organizationManagementService =
  createOrganizationManagementService({
    OrganizationModel: Organization,
    ElectionModel: Election,
    TimerModel: Timer,
  });
export const dashboardService = createDashboardService({
  electionVotersService,
  ElectionModel: Election,
  OrganizationModel: Organization,
  TimerModel: Timer,
  UserOrganizationModel: UserOrganization,
  VotesModel: Votes,
});
export const userManagementService = createUserManagementService({
  UserModel: User,
  OrganizationModel: Organization,
  UserOrganizationModel: UserOrganization,
});

export const authService = {
  ...userService,
  ...codeService,
};

export default {
  votesService,
  contestantsService,
  timerService,
  codeService,
  userService,
  electionVotersService,
  electionSettingsService,
  electionService,
  ballotService,
  electionManagementService,
  organizationService,
  organizationManagementService,
  dashboardService,
  userManagementService,
  authService,
};
