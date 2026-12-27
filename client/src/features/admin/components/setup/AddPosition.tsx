import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import AdminFormFieldText from "../AdminFormFieldText";
import styles from "./Positions.module.css";
import adminStyles from "../users/AdminUsers.module.css";

interface AddPositionProps {
  /** The common positions that aren't on the list yet. */
  commonPositions: string[];
  /** Returns whether the name was accepted. */
  onAdd: (name: string) => boolean;
}

/** Adds a position by typing its name or by picking a common one. */
export default function AddPosition({
  commonPositions,
  onAdd,
}: AddPositionProps) {
  const [name, setName] = useState("");

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (onAdd(name.trim())) setName("");
  };

  return (
    <>
      <form onSubmit={add} className={adminStyles.search}>
        <AdminFormFieldText
          label="New position"
          name="new-position"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" className={adminStyles.secondary}>
          <Plus size={18} aria-hidden="true" />
          Add
        </button>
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
                onClick={() => onAdd(position)}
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
