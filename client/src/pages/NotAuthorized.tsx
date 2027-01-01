import ElectionNotAuthorized from "features/election/components/notAuthorized/ElectionNotAuthorized";
import { useLocation } from "react-router-dom";

/** Where people are sent when they open an election, or its results, that they may not see. */
export default function NotAuthorized() {
  const { from, electionName } = (useLocation().state ?? {}) as {
    from?: string;
    electionName?: string;
  };
  return <ElectionNotAuthorized electionPath={from} name={electionName} />;
}
