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
  KeyVoter,
  KeyVoterEvent,
} from "../models";

import createVotesService from "../services/votesService";
import createContestantsService from "./contestantsService";
import createTimerService from "./timerService";
import createCodeService from "./codeService";
import createUserService from "./userService";
import createBallotService from "./ballotService";
import createContestantProfilesService from "./contestantProfilesService";
import createElectionService from "./electionService";
import createElectionManagementService from "./electionManagementService";
import createElectionSettingsService from "./electionSettingsService";
import createElectionStatisticsService from "./electionStatisticsService";
import createElectionVotersService from "./electionVotersService";
import createKeyDeliveryService from "./keyDeliveryService";
import createKeySendingService from "./keySendingService";
import createKeyVoterEventsService from "./keyVoterEventsService";
import createKeyVotersService from "./keyVotersService";
import createSmsCreditsService from "./smsCreditsService";
import createOrganizationManagementService from "./organizationManagementService";
import createOrganizationService from "./organizationService";
import createDashboardService from "./dashboardService";
import createUserManagementService from "./userManagementService";

export const votesService = createVotesService(Votes);
export const contestantsService = createContestantsService(Contestants);
export const timerService = createTimerService(Timer);
export const codeService = createCodeService(Code);
export const userService = createUserService(User);
export const electionVotersService = createElectionVotersService({
  ElectionVoterModel: ElectionVoter,
  TimerModel: Timer,
});
export const electionSettingsService = createElectionSettingsService({
  ElectionModel: Election,
  timerService,
  votesService,
});
export const keyVotersService = createKeyVotersService({
  KeyVoterModel: KeyVoter,
  ElectionModel: Election,
  VotesModel: Votes,
});
export const keyVoterEventsService = createKeyVoterEventsService({
  KeyVoterEventModel: KeyVoterEvent,
  UserModel: User,
});
export const smsCreditsService = createSmsCreditsService({
  OrganizationModel: Organization,
  ElectionModel: Election,
  KeyVoterModel: KeyVoter,
});
export const keyDeliveryService = createKeyDeliveryService({
  KeyVoterModel: KeyVoter,
  keyVotersService,
  smsCreditsService,
});
export const keySendingService = createKeySendingService({
  KeyVoterModel: KeyVoter,
  ElectionModel: Election,
  keyVotersService,
  smsCreditsService,
});
export const electionService = createElectionService({
  electionSettingsService,
  electionVotersService,
  keyVotersService,
  votesService,
  contestantsService,
  timerService,
  ElectionModel: Election,
});
export const electionStatisticsService = createElectionStatisticsService({
  electionService,
  electionSettingsService,
  electionVotersService,
  keyVotersService,
  timerService,
  votesService,
});
export const contestantProfilesService = createContestantProfilesService({
  contestantsService,
  electionSettingsService,
  electionVotersService,
  ElectionModel: Election,
});
export const ballotService = createBallotService({
  ElectionModel: Election,
  ContestantsModel: Contestants,
  VotesModel: Votes,
});
export const electionManagementService = createElectionManagementService({
  ContestantsModel: Contestants,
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
  Contestants,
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
  keyVotersService,
  keyVoterEventsService,
  smsCreditsService,
  keyDeliveryService,
  keySendingService,
  electionService,
  electionStatisticsService,
  contestantProfilesService,
  ballotService,
  electionManagementService,
  organizationService,
  organizationManagementService,
  dashboardService,
  userManagementService,
  authService,
};
