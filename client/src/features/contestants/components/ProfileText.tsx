import RichText from "components/richText/RichText";
import { useAxios } from "hooks/useAxios";
import { FileText } from "lucide-react";
import { useCallback, useEffect } from "react";

import pillStyles from "./PillLink.module.css";
import styles from "./ProfileText.module.css";

interface ProfileTextProps {
  electionId: string;
  contestantId: string;
}

/** Loads and shows what was written about a contestant, or says that there is nothing. */
export default function ProfileText({
  electionId,
  contestantId,
}: ProfileTextProps) {
  const { response, error, triggerRequest } = useAxios<{ profile: string }>();

  const load = useCallback(
    () =>
      triggerRequest({
        params: {
          method: "GET",
          url: `/api/v1/election/contestants/${encodeURIComponent(contestantId)}/profile`,
          params: { electionId },
        },
      }),
    [contestantId, electionId, triggerRequest],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section
      className={`${styles.panel} ${response?.profile ? "" : styles.short}`}
      aria-label="Profile"
    >
      <h2 className={styles.title}>Profile</h2>
      {response?.profile ? (
        <div className={styles.text}>
          <RichText html={response.profile} />
        </div>
      ) : (
        <div className={styles.message}>
          {error && (
            <>
              <p role="alert">We couldn&apos;t load this profile.</p>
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
              <p>No Profile Information for this contestant.</p>
            </>
          )}
          {!error && !response && <p role="status">Loading profile...</p>}
        </div>
      )}
    </section>
  );
}
