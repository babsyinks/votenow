import { usePending } from "hooks/usePending";
import { Save } from "lucide-react";
import { useState } from "react";

import styles from "./AdminUsers.module.css";
import {
  ASSIGNABLE_PLANS,
  getPlanLabel,
} from "../../helpers/managedUserLabels";

interface UserPlanProps {
  plan: string;
  isSaving: boolean;
  onChangePlan: (plan: string) => Promise<unknown>;
}

/** Shows a user's plan and lets it be changed, except for admins. */
export default function UserPlan({
  plan,
  isSaving,
  onChangePlan,
}: UserPlanProps) {
  const [selected, setSelected] = useState(plan);
  const { isPending, track } = usePending();

  if (plan === "admin") {
    return (
      <p className={styles.field}>
        Plan <span className={styles.tag}>{getPlanLabel(plan)}</span>
      </p>
    );
  }

  return (
    <div className={styles.plan}>
      <label className={styles.field}>
        Plan
        <select
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          disabled={isSaving}
          className={styles.input}
        >
          {ASSIGNABLE_PLANS.map((option) => (
            <option key={option} value={option}>
              {getPlanLabel(option)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className={styles.secondary}
        disabled={isSaving || selected === plan}
        aria-busy={isPending}
        onClick={() => void track(onChangePlan(selected))}
      >
        <Save size={18} aria-hidden="true" />
        Save plan
      </button>
    </div>
  );
}
