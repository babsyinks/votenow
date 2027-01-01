import { Plus, Search } from "lucide-react";
import { useState } from "react";

import CreateOrganization from "./CreateOrganization";
import FindOrganization from "./FindOrganization";
import styles from "./Setup.module.css";
import type { ElectionSetup } from "../../hooks/useElectionSetup";

interface OrganizationStepProps {
  setup: ElectionSetup;
  onContinue: () => void;
}

export default function OrganizationStep({
  setup,
  onContinue,
}: OrganizationStepProps) {
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className={styles.stack}>
      <div
        role="group"
        aria-label="Find or create an organization"
        className={styles.toggle}
      >
        <button
          type="button"
          aria-pressed={!isCreating}
          onClick={() => setIsCreating(false)}
        >
          <Search size={18} aria-hidden="true" />
          Find
        </button>
        <button
          type="button"
          aria-pressed={isCreating}
          onClick={() => setIsCreating(true)}
        >
          <Plus size={18} aria-hidden="true" />
          Create
        </button>
      </div>
      {isCreating ? (
        <CreateOrganization setup={setup} onCreated={onContinue} />
      ) : (
        <FindOrganization setup={setup} onContinue={onContinue} />
      )}
    </div>
  );
}
