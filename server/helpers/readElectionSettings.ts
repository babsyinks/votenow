import {
  MAX_VOTE_COUNTDOWN,
  MIN_VOTE_COUNTDOWN,
} from "../config/voteCountdown";
import type { ElectionSettings } from "../services/electionSettingsService";
import generateCustomError from "../utils/generateCustomError";

/** Returns a setting that is on or off, or undefined when the request leaves it as it is. */
const readSwitch = (value: unknown, message: string): boolean | undefined =>
  value === undefined || typeof value === "boolean"
    ? value
    : generateCustomError(message, 400);

const readCountdown = (value: unknown): number | undefined => {
  if (value === undefined) return undefined;
  const isAllowed =
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= MIN_VOTE_COUNTDOWN &&
    value <= MAX_VOTE_COUNTDOWN;
  return isAllowed
    ? value
    : generateCustomError(
        "Set the countdown to vote submission to a whole number of seconds from " +
          `${MIN_VOTE_COUNTDOWN} to ${MAX_VOTE_COUNTDOWN}`,
        400,
      );
};

/** Reads the settings a request changes. It refuses values that can't be used, or no settings. */
export const readElectionSettings = (
  body: Record<string, unknown>,
): Partial<ElectionSettings> => {
  const settings = {
    showLiveResults: readSwitch(
      body.showLiveResults,
      "Choose whether to show live vote results",
    ),
    allowVoteCancelling: readSwitch(
      body.allowVoteCancelling,
      "Choose whether voters can cancel a vote",
    ),
    voteCountdownSeconds: readCountdown(body.voteCountdownSeconds),
  };
  if (Object.values(settings).every((value) => value === undefined)) {
    generateCustomError("Choose a setting to change", 400);
  }
  return settings;
};
