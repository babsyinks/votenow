import RichText from "components/richText/RichText";
import { useAxios } from "hooks/useAxios";
import { FileText } from "lucide-react";
import { useCallback, useEffect } from "react";

import styles from "./ContestantText.module.css";
import pillStyles from "./PillLink.module.css";
import {
  contestantTopics,
  type ContestantTopic,
} from "../helpers/contestantTopics";

interface ContestantTextProps {
  topic: ContestantTopic;
  electionId: string;
  contestantId: string;
}

/** Loads and shows a contestant's profile or manifesto, or says that there is nothing. */
export default function ContestantText({
  topic,
  electionId,
  contestantId,
}: ContestantTextProps) {
  const { name } = contestantTopics[topic];
  const { response, error, triggerRequest } =
    useAxios<Partial<Record<ContestantTopic, string>>>();
  const html = response?.[topic];

  const load = useCallback(
    () =>
      triggerRequest({
        params: {
          method: "GET",
          url: `/api/v1/election/contestants/${encodeURIComponent(contestantId)}/${topic}`,
          params: { electionId },
        },
      }),
    [contestantId, electionId, topic, triggerRequest],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section
      className={`${styles.panel} ${html ? "" : styles.short}`}
      aria-label={name}
    >
      <h2 className={styles.title}>{name}</h2>
      {html ? (
        <div className={styles.text}>
          <RichText html={html} />
        </div>
      ) : (
        <div className={styles.message}>
          {error && (
            <>
              <p role="alert">We couldn&apos;t load this {topic}.</p>
              <button
                type="button"
                className={`${pillStyles.pill} ${pillStyles.strong}`}
                onClick={() => void load()}
              >
                Try again
              </button>
            </>
          )}
          {response && (
            <>
              <span className={styles.icon}>
                <FileText size={30} aria-hidden="true" />
              </span>
              <p>No {name} Information for this contestant.</p>
            </>
          )}
          {!error && !response && <p role="status">Loading {topic}...</p>}
        </div>
      )}
    </section>
  );
}
