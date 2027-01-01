import type { ElectionStatus } from "features/election/utils/mapTimerStatusToElectionStatus";
import getStatusMessage from "features/home/helpers/getStatusMessage";

describe("getStatusMessage", () => {
  it.each<[ElectionStatus, number, string]>([
    ["active_preElectionCountdown", 1, "⏳ 1 Election Countdown In Progress"],
    ["active_preElectionCountdown", 2, "⏳ 2 Election Countdowns In Progress"],
    ["active_election_live", 1, "🟢 1 Election is Live"],
    ["active_election_live", 2, "🟢 2 Elections are Live"],
    ["active_election_ended", 1, "🏁 1 Election Has Ended"],
    ["active_election_ended", 3, "🏁 3 Elections Have Ended"],
  ])("returns the message for %s with %i", (status, count, message) => {
    expect(getStatusMessage(status, count)).toBe(message);
  });

  // The types rule most of these out, but a bad value shouldn't put anything on the page.
  it.each<[string, unknown]>([
    ["an inactive election", "inActive"],
    ["unknown status", "some_unknown_status"],
    ["undefined input", undefined],
    ["null input", null],
    ["empty string input", ""],
    ["number input", 123],
    ["object input", {}],
  ])("returns empty string for %s", (_description, status) => {
    expect(getStatusMessage(status as ElectionStatus, 1)).toBe("");
  });
});
