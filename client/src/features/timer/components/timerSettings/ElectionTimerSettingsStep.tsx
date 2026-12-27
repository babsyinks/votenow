import setupStyles from "features/admin/components/setup/Setup.module.css";
import styles from "features/admin/components/users/AdminUsers.module.css";
import type { ElectionTimer } from "features/timer/hooks/useElectionTimer";

import ElectionTimerSettingsForm from "./ElectionTimerSettingsForm";
import ElectionTimerSettingsSummary from "./ElectionTimerSettingsSummary";

interface ElectionTimerSettingsStepProps {
  timer: ElectionTimer;
}

/** Shows the election's schedule, or the form for setting it when there is none. */
export default function ElectionTimerSettingsStep({
  timer,
}: ElectionTimerSettingsStepProps) {
  const { startDate, endDate, errorMessage, successMessage } = timer;

  return (
    <div className={setupStyles.stack}>
      {errorMessage && (
        <p role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
      <p role="status" className={styles.success}>
        {successMessage}
      </p>
      {startDate || endDate ? (
        <ElectionTimerSettingsSummary timer={timer} />
      ) : (
        <ElectionTimerSettingsForm timer={timer} />
      )}
    </div>
  );
}
