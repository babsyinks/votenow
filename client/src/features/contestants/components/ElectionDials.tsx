import type { DashboardElections } from "features/dashboard/types/dashboardTypes";
import ResultsIntro from "features/results/components/ResultsIntro";
import { useState } from "react";

import ElectionDialCard from "./ElectionDialCard";
import styles from "./ElectionDials.module.css";
import ElectionSearch from "./ElectionSearch";
import pillStyles from "./PillLink.module.css";
import {
  contestantTopics,
  type ContestantTopic,
} from "../helpers/contestantTopics";
import { getElectionCards } from "../helpers/getElectionCards";

/** Lists the user's elections, so that they can choose whose contestants to read about. */
export default function ElectionDials({
  elections,
  topic,
}: {
  elections: DashboardElections;
  topic: ContestantTopic;
}) {
  const [searchedName, setSearchedName] = useState("");
  const cards = getElectionCards(elections);
  const searched = searchedName.trim().toLowerCase();
  const found = cards.filter(({ name }) =>
    name.toLowerCase().includes(searched),
  );

  return (
    <div className={styles.page}>
      <ResultsIntro
        title={`Contestants ${contestantTopics[topic].plural}`}
        details="Choose an election to see who is contesting."
      >
        {cards.length > 0 && (
          <ElectionSearch name={searchedName} onNameChange={setSearchedName} />
        )}
      </ResultsIntro>
      {found.length > 0 ? (
        <ul className={styles.elections}>
          {found.map((election) => (
            <ElectionDialCard
              key={election.electionId}
              election={election}
              topic={topic}
            />
          ))}
        </ul>
      ) : (
        <div className={styles.none}>
          <p role="status">
            {cards.length > 0
              ? "No election matches your search."
              : "You have no elections yet. Those you can take part in will appear here."}
          </p>
          {cards.length > 0 && (
            <button
              type="button"
              className={`${pillStyles.pill} ${pillStyles.strong}`}
              onClick={() => setSearchedName("")}
            >
              Show all elections
            </button>
          )}
        </div>
      )}
    </div>
  );
}
