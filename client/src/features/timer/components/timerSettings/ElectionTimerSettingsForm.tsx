import { CalendarClock } from "lucide-react";
import type { FormEvent } from "react";
import AdminFormFieldText from "features/admin/components/AdminFormFieldText";
import setupStyles from "features/admin/components/setup/Setup.module.css";
import styles from "features/admin/components/users/AdminUsers.module.css";
import readSchedule from "features/timer/helpers/readSchedule";
import type { ElectionTimer } from "features/timer/hooks/useElectionTimer";
import useTimerSchedule from "features/timer/hooks/useTimerSchedule";

interface ElectionTimerSettingsFormProps {
  timer: ElectionTimer;
}

export default function ElectionTimerSettingsForm({
  timer,
}: ElectionTimerSettingsFormProps) {
  const { mergedTimerState, ...fields } = useTimerSchedule();
  const { dates, problem } = readSchedule(fields);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (dates && !problem) void timer.setTimer(dates);
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={timer.isSaving} className={setupStyles.stack}>
        <div className={setupStyles.columns}>
          {mergedTimerState.map(({ label, ...field }) => (
            <AdminFormFieldText
              key={label}
              label={label}
              name={label.replace(/\s+/g, "-").toLowerCase()}
              required
              {...field}
            />
          ))}
        </div>
        {problem && (
          <p role="alert" className={styles.error}>
            {problem}
          </p>
        )}
        <button
          type="submit"
          className={styles.primary}
          disabled={!dates || Boolean(problem)}
        >
          <CalendarClock size={18} aria-hidden="true" />
          {timer.isSaving ? "Setting schedule…" : "Set schedule"}
        </button>
      </fieldset>
    </form>
  );
}
