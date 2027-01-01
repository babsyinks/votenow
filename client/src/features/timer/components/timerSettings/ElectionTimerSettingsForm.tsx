import FormError from "components/ui/FormError";
import AdminFormFieldText from "features/admin/components/AdminFormFieldText";
import setupStyles from "features/admin/components/setup/Setup.module.css";
import styles from "features/admin/components/users/AdminUsers.module.css";
import readSchedule from "features/timer/helpers/readSchedule";
import type { ElectionTimer } from "features/timer/hooks/useElectionTimer";
import useTimerSchedule from "features/timer/hooks/useTimerSchedule";
import { CalendarClock } from "lucide-react";
import type { FormEvent } from "react";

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
    <form onSubmit={handleSubmit} onChange={timer.clearError}>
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
        <FormError message={problem || timer.errorMessage} />
        <button
          type="submit"
          className={styles.primary}
          disabled={!dates || Boolean(problem)}
          aria-busy={timer.isSaving}
        >
          <CalendarClock size={18} aria-hidden="true" />
          {timer.isSaving ? "Setting schedule…" : "Set schedule"}
        </button>
      </fieldset>
    </form>
  );
}
