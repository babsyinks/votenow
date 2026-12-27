import { Vote } from "lucide-react";

import CreateElection from "./CreateElection";
import PickButton from "./PickButton";
import styles from "./Setup.module.css";
import StepActions from "./StepActions";
import type { ElectionSetup } from "../../hooks/useElectionSetup";
import adminStyles from "../users/AdminUsers.module.css";

interface ElectionStepProps {
  setup: ElectionSetup;
  onBack: () => void;
  onContinue: () => void;
}

export default function ElectionStep({
  setup,
  onBack,
  onContinue,
}: ElectionStepProps) {
  const { elections, election, electionsError } = setup;

  return (
    <div className={styles.stack}>
      {electionsError && (
        <p role="alert" className={adminStyles.error}>
          {electionsError.message}
        </p>
      )}
      <p role="status" className={`${adminStyles.hint} ${styles.status}`}>
        {!elections && !electionsError && "Loading elections…"}
        {elections?.length === 0 &&
          "No inactive or concluded elections are available. Create one below."}
      </p>
      <div className={styles.picks}>
        {elections?.map((item) => (
          <PickButton
            key={item.election_id}
            icon={Vote}
            name={item.name}
            note={item.status === "inActive" ? "Not started" : "Concluded"}
            isPicked={election?.election_id === item.election_id}
            onPick={() => setup.selectElection(item)}
          />
        ))}
      </div>
      <hr className={adminStyles.groove} />
      <CreateElection setup={setup} onCreated={onContinue} />
      <StepActions
        onBack={onBack}
        onContinue={onContinue}
        canContinue={Boolean(election)}
      />
    </div>
  );
}
