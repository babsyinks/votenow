import type { ElectionStatus } from "features/election/utils/mapTimerStatusToElectionStatus";
import getStatusMessage from "features/home/helpers/getStatusMessage";

describe("getStatusMessage", () => {
  it('returns correct message for "active_preElectionCountdown"', () => {
    expect(getStatusMessage("active_preElectionCountdown")).toBe(
      "Election Countdown In Progress",
    );
  });

  it('returns correct message for "active_election_live"', () => {
    expect(getStatusMessage("active_election_live")).toBe(
      "🟢 Election Is Live",
    );
  });

  it('returns correct message for "active_election_ended"', () => {
    expect(getStatusMessage("active_election_ended")).toBe(
      "⚠️ Election Has Ended",
    );
  });

  // The types rule these out, but a bad value shouldn't put anything on the page.
  it.each<[string, unknown]>([
    ["unknown status", "some_unknown_status"],
    ["undefined input", undefined],
    ["null input", null],
    ["empty string input", ""],
    ["number input", 123],
    ["object input", {}],
  ])("returns empty string for %s", (_description, status) => {
    expect(getStatusMessage(status as ElectionStatus)).toBe("");
  });
});
