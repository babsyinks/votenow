import type { TimerService } from "./timerService";
import { getElectionStatus } from "../helpers/electionStatus";
import type { Election } from "../models/election";
import generateCustomError from "../utils/generateCustomError";

/** What managers and admins can control about an election. */
export interface ElectionSettings {
  /** Whether voters see vote counts, for positions and contestants, while voting is open. */
  showLiveResults: boolean;
}

interface ElectionSettingsServiceDependencies {
  ElectionModel: typeof Election;
  timerService: TimerService;
}

export const createElectionSettingsService = ({
  ElectionModel,
  timerService,
}: ElectionSettingsServiceDependencies) => {
  return {
    /** Changes an election's settings, also while people are voting in it. */
    async updateSettings(
      electionId: string,
      { showLiveResults }: ElectionSettings,
    ): Promise<void> {
      const [updatedCount] = await ElectionModel.update(
        { show_live_results: showLiveResults },
        { where: { election_id: electionId } },
      );
      if (updatedCount === 0) generateCustomError("Election not found", 404);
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
