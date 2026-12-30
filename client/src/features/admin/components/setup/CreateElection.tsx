import FormError from "components/ui/FormError";
import { usePending } from "hooks/usePending";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import type { ElectionSetup } from "../../hooks/useElectionSetup";
import AdminFormFieldText from "../AdminFormFieldText";
import styles from "../users/AdminUsers.module.css";

interface CreateElectionProps {
  setup: ElectionSetup;
  onCreated: () => void;
}

export default function CreateElection({
  setup,
  onCreated,
}: CreateElectionProps) {
  const [name, setName] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
  const { isPending, track } = usePending();
  const errorMessage = hasFailed ? setup.electionError?.message : undefined;

  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    setHasFailed(false);
    const isCreated = await track(setup.createElection(name.trim()));
    setHasFailed(!isCreated);
    if (isCreated) onCreated();
  };

  return (
    <form onSubmit={create} className={styles.search}>
      <AdminFormFieldText
        label="New election name"
        name="new-election-name"
        value={name}
        onChange={(event) => {
          setHasFailed(false);
          setName(event.target.value);
        }}
        aria-invalid={Boolean(errorMessage)}
        required
      />
      <button
        type="submit"
        className={styles.secondary}
        disabled={isPending}
        aria-busy={isPending}
      >
        <Plus size={18} aria-hidden="true" />
        Create election
      </button>
      <FormError message={errorMessage} className={styles.fieldError} />
    </form>
  );
}
