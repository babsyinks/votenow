import type { TimerService } from "./timerService";
import type { VotesService } from "./votesService";
import { KEY_CHANNEL_NAMES, type KeyChannel } from "../config/keyChannels";
import { getElectionStatus } from "../helpers/electionStatus";
import { canMakeKeys } from "../helpers/voterCodes";
import type {
  Election,
  ElectionAttributes,
  SignInMethod,
} from "../models/election";
import generateCustomError from "../utils/generateCustomError";

/** What managers and admins can control about an election. */
export interface ElectionSettings {
  /** Whether voters see vote counts, for positions and contestants, while voting is open. */
  showLiveResults: boolean;
  /** Whether a countdown runs before a vote is sent, during which the voter can cancel it. */
  allowVoteCancelling: boolean;
  /** How long that countdown is. It is kept while cancelling is off. */
  voteCountdownSeconds: number;
}

interface ElectionSettingsServiceDependencies {
  ElectionModel: typeof Election;
  timerService: TimerService;
  votesService: VotesService;
}

export const createElectionSettingsService = ({
  ElectionModel,
  timerService,
  votesService,
}: ElectionSettingsServiceDependencies) => {
  const save = async (
    electionId: string,
    values: Partial<ElectionAttributes>,
  ): Promise<void> => {
    const [updatedCount] = await ElectionModel.update(values, {
      where: { election_id: electionId },
    });
    if (updatedCount === 0) generateCustomError("Election not found", 404);
  };

  return {
    /**
     * Changes the given settings of an election, also while people are voting in it. The others
     * stay as they are.
     */
    async updateSettings(
      electionId: string,
      {
        showLiveResults,
        allowVoteCancelling,
        voteCountdownSeconds,
      }: Partial<ElectionSettings>,
    ): Promise<void> {
      await save(electionId, {
        show_live_results: showLiveResults,
        allow_vote_cancelling: allowVoteCancelling,
        vote_countdown_seconds: voteCountdownSeconds,
      });
    },

    /** Returns how many seconds voters can cancel a vote for, or null when they can't. */
    async getVoteCountdown(electionId: string): Promise<number | null> {
      const election = await ElectionModel.findByPk(electionId);
      return election?.allow_vote_cancelling
        ? election.vote_countdown_seconds
        : null;
    },

    /**
     * Chooses how voters prove who they are. It can't change once people may have voted, because
     * they could then vote again the other way.
     */
    async setSignInMethod(
      electionId: string,
      signInMethod: SignInMethod,
    ): Promise<void> {
      if (signInMethod === "voter_key" && !canMakeKeys()) {
        generateCustomError("Voter IDs and Keys are not set up yet", 503);
      }
      const [timer, votedCounts] = await Promise.all([
        timerService.findTimerByElectionId(electionId),
        votesService.countVotersByElection([electionId]),
      ]);
      const status = getElectionStatus(timer);
      const hasOpened =
        status === "active_election_live" || status === "active_election_ended";
      if (hasOpened || votedCounts.has(electionId)) {
        generateCustomError(
          "How voters sign in can't be changed once voting has opened",
          409,
        );
      }
      await save(electionId, { sign_in_method: signInMethod });
    },

    /** Chooses the ways managers can give voters their Voter ID and Key. Only admins may. */
    async setKeyChannels(
      electionId: string,
      keyChannels: KeyChannel[],
    ): Promise<void> {
      await save(electionId, { key_channels: keyChannels });
    },

    /** Tells if voters need a Voter ID and Key instead of an account. */
    async usesVoterKeys(electionId: string): Promise<boolean> {
      const election = await ElectionModel.findByPk(electionId);
      return election?.sign_in_method === "voter_key";
    },

    /**
     * Finds an election that uses Voter IDs and Keys. It refuses if any of the given ways to give
     * them out is turned off for this election.
     */
    async getKeyElection(
      electionId: string,
      channels: readonly KeyChannel[] = [],
    ): Promise<Election> {
      const election = await ElectionModel.findByPk(electionId);
      if (!election) return generateCustomError("Election not found", 404);
      if (election.sign_in_method !== "voter_key") {
        generateCustomError(
          "Voters sign in to this election with an account",
          409,
        );
      }
      const blocked = channels.find(
        (channel) => !election.key_channels.includes(channel),
      );
      if (blocked) {
        generateCustomError(
          `${KEY_CHANNEL_NAMES[blocked]} is turned off for this election. ` +
            "Contact VoteNow to turn it on.",
          403,
        );
      }
      return election;
    },

    /**
     * Checks if voters may know how many votes each position and contestant has. They always may
     * once voting has closed, because the results are final then.
     */
    async areVotesShown(electionId: string): Promise<boolean> {
      const election = await ElectionModel.findByPk(electionId);
      if (election?.show_live_results) return true;

      const timer = await timerService.findTimerByElectionId(electionId);
      return getElectionStatus(timer) === "active_election_ended";
    },
  };
};

export type ElectionSettingsService = ReturnType<
  typeof createElectionSettingsService
>;
export default createElectionSettingsService;
