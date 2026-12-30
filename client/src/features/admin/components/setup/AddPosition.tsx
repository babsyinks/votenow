import FormError from "components/ui/FormError";
import type { SubmitPositionName } from "features/election-manager-dashboard/helpers/positionEditor";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import AdminFormFieldText from "../AdminFormFieldText";
import styles from "./Positions.module.css";
import adminStyles from "../users/AdminUsers.module.css";

interface AddPositionProps {
  /** The common positions that aren't on the list yet. */
  commonPositions: string[];
  onAdd: SubmitPositionName;
}

/** Adds a position by typing its name or by picking a common one. */
export default function AddPosition({
  commonPositions,
  onAdd,
}: AddPositionProps) {
  const [name, setName] = useState("");
  const [problem, setProblem] = useState("");

  const changeName = (newName: string) => {
    setProblem("");
    setName(newName);
  };

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (onAdd(name.trim(), setProblem)) changeName("");
  };

  return (
    <>
      <form onSubmit={add} className={adminStyles.search}>
        <AdminFormFieldText
          label="New position"
          name="new-position"
          value={name}
          onChange={(event) => changeName(event.target.value)}
          aria-invalid={Boolean(problem)}
        />
        <button type="submit" className={adminStyles.secondary}>
          <Plus size={18} aria-hidden="true" />
          Add
        </button>
        <FormError message={problem} className={adminStyles.fieldError} />
      </form>
      {commonPositions.length > 0 && (
        <div role="group" aria-labelledby="common-positions">
          <h2 id="common-positions" className={styles.subtitle}>
            Common positions
          </h2>
          <div className={styles.common}>
            {commonPositions.map((position) => (
              <button
                key={position}
                type="button"
                className={styles.chip}
                aria-label={`Add ${position}`}
                onClick={() => onAdd(position, setProblem)}
              >
                <Plus size={16} aria-hidden="true" />
                {position}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
