import Block from "components/ui/Block";
import type { DashboardElection } from "features/dashboard/types/dashboardTypes";
import { useEffect, useReducer } from "react";

import styles from "./ElectionStatusList.module.css";
import countElectionStatuses from "../helpers/countElectionStatuses";
import getStatusMessage from "../helpers/getStatusMessage";

interface ElectionStatusListProps {
  elections: DashboardElection[];
}

/** Shows an indicator for each status, and updates them as elections open, close and become old. */
export default function ElectionStatusList({
  elections,
}: ElectionStatusListProps) {
  const [, checkAgain] = useReducer((checks: number) => checks + 1, 0);

  useEffect(() => {
    const interval = setInterval(checkAgain, 1000);
    return () => clearInterval(interval);
  }, []);

  const statuses = countElectionStatuses(elections);
  if (statuses.length === 0) return null;

  return (
    <Block className={styles.list}>
      {statuses.map(({ status, count }) => (
        <Block
          key={status}
          className={`bg-red text-white px-1r-py-0p5r border-rounded-0p4r fw-600 bs-black-lite ${status === "active_election_live" ? "blink" : ""}`}
        >
          {getStatusMessage(status, count)}
        </Block>
      ))}
    </Block>
  );
}
