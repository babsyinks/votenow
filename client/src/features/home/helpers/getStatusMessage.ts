import type { ElectionStatus } from "features/election/utils/mapTimerStatusToElectionStatus";

/** Says how many elections have a status, e.g. "🟢 2 Elections are Live". */
const getStatusMessage = (status: ElectionStatus, count: number) => {
  const isPlural = count > 1;

  switch (status) {
    case "active_preElectionCountdown":
      return `⏳ ${count} Election ${isPlural ? "Countdowns" : "Countdown"} In Progress`;
    case "active_election_live":
      return `🟢 ${count} ${isPlural ? "Elections are" : "Election is"} Live`;
    case "active_election_ended":
      return `🏁 ${count} ${isPlural ? "Elections Have" : "Election Has"} Ended`;
    default:
      return "";
  }
};

export default getStatusMessage;
