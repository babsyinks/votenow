import FormError from "components/ui/FormError";
import { format } from "date-fns";
import electionStyles from "features/admin/components/managed/Managed.module.css";
import setupStyles from "features/admin/components/setup/Setup.module.css";
import type { ElectionTimer } from "features/timer/hooks/useElectionTimer";
import { CalendarX2 } from "lucide-react";

import styles from "./ElectionTimerSettingsSummary.module.css";

interface ElectionTimerSettingsSummaryProps {
  timer: ElectionTimer;
}

/** Shows when voting opens and closes, with a button for cancelling it. */
export default function ElectionTimerSettingsSummary({
  timer,
}: ElectionTimerSettingsSummaryProps) {
  const moments = [
    { label: "Voting opens", date: timer.startDate },
    { label: "Voting closes", date: timer.endDate },
  ];

  return (
    <>
      <dl className={`${setupStyles.columns} ${styles.moments}`}>
        {moments.map(({ label, date }) => (
          <div key={label} className={styles.moment}>
            <dt>{label}</dt>
            <dd className={styles.day}>
              {date ? format(date, "d MMMM yyyy") : "Not set"}
            </dd>
            {date && <dd>{format(date, "h:mm aaa")}</dd>}
          </div>
        ))}
      </dl>
      <FormError message={timer.errorMessage} />
      <button
        type="button"
        className={electionStyles.danger}
        disabled={timer.isSaving}
        aria-busy={timer.isSaving}
        onClick={() => void timer.cancelTimer()}
      >
        <CalendarX2 size={18} aria-hidden="true" />
        {timer.isSaving ? "Cancelling schedule…" : "Cancel schedule"}
      </button>
    </>
  );
}
