import type { createElectionService } from "./electionService";
import type { ElectionSettingsService } from "./electionSettingsService";
import type { ElectionVotersService } from "./electionVotersService";
import type { KeyVotersService } from "./keyVotersService";
import type { TimerService } from "./timerService";
import type { VotesService } from "./votesService";
import type { ElectionDetails } from "../helpers/electionHelpers";
import { getElectionStatus } from "../helpers/electionStatus";
import type { ElectionVoter } from "../helpers/electionVoter";
import {
  getFirstVoteTimes,
  getVotingPeriods,
  type VotingPeriod,
} from "../helpers/votingPeriods";

/** How many people could vote in an election, and when votes came in. */
export interface VotingRecord {
  /** Missing when there was no voter list, so everyone with an account could vote. */
  permittedCount: number | null;
  opensAt: Date | null;
  closesAt: Date | null;
  firstVoteAt: Date | null;
  /** When half of the voters had started voting. */
  halfVotedAt: Date | null;
  lastVoteAt: Date | null;
  periods: VotingPeriod[];
}

export interface ElectionStatistics {
  electionData: ElectionDetails[];
  votesShown: boolean;
  /** Missing until voting has closed. */
  voting: VotingRecord | null;
}

interface ElectionStatisticsServiceDependencies {
  electionService: ReturnType<typeof createElectionService>;
  electionSettingsService: ElectionSettingsService;
  electionVotersService: ElectionVotersService;
  keyVotersService: KeyVotersService;
  timerService: TimerService;
  votesService: VotesService;
}

/**
 * Election statistics service factory.
 *
 * Tells how voting went once it has closed, without saying who voted when.
 */
export const createElectionStatisticsService = ({
  electionService,
  electionSettingsService,
  electionVotersService,
  keyVotersService,
  timerService,
  votesService,
}: ElectionStatisticsServiceDependencies) => {
  /** Counts the people on the voter list, or returns null if the election has none. */
  const countListedVoters = async (
    electionId: string,
  ): Promise<number | null> => {
    const usesVoterKeys =
      await electionSettingsService.usesVoterKeys(electionId);
    const counts = await (
      usesVoterKeys ? keyVotersService : electionVotersService
    ).countByElection([electionId]);
    return counts.get(electionId) ?? null;
  };

  return {
    /**
     * Returns an election's results together with how voting went. It refuses people who may not
     * see the results.
     */
    async getStatisticsForVoter(
      electionId: string,
      voter: ElectionVoter,
    ): Promise<ElectionStatistics> {
      const results = await electionService.getElectionForVoter(
        electionId,
        voter,
      );
      const timer = await timerService.findTimerByElectionId(electionId);
      if (getElectionStatus(timer) !== "active_election_ended") {
        return { ...results, voting: null };
      }

      const [listedCount, voteTimes] = await Promise.all([
        countListedVoters(electionId),
        votesService.getVoteTimes(electionId),
      ]);
      const firstVoteTimes = getFirstVoteTimes(voteTimes);
      const votedCount = firstVoteTimes.length;
      return {
        ...results,
        voting: {
          // People can vote before the list is saved, or be taken off it after voting.
          permittedCount: listedCount && Math.max(listedCount, votedCount),
          opensAt: timer?.startDate ?? null,
          closesAt: timer?.endDate ?? null,
          firstVoteAt: firstVoteTimes[0] ?? null,
          halfVotedAt: firstVoteTimes[Math.ceil(votedCount / 2) - 1] ?? null,
          lastVoteAt: voteTimes[voteTimes.length - 1]?.castAt ?? null,
          periods: getVotingPeriods(voteTimes),
        },
      };
    },
  };
};

export type ElectionStatisticsService = ReturnType<
  typeof createElectionStatisticsService
>;
export default createElectionStatisticsService;
