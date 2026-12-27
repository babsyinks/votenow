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
  const { electionError } = setup;

  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (name.trim() && (await setup.createElection(name.trim()))) onCreated();
  };

  return (
    <>
      <form onSubmit={create} className={styles.search}>
        <AdminFormFieldText
          label="New election name"
          name="new-election-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <button type="submit" className={styles.secondary}>
          <Plus size={18} aria-hidden="true" />
          Create election
        </button>
      </form>
      {electionError && (
        <p role="alert" className={styles.error}>
          {electionError.message}
        </p>
      )}
    </>
  );
}
