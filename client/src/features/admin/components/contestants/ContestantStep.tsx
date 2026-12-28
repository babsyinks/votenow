import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";
import type { StandingContestant } from "features/election-manager-dashboard/types/election.type";

import ContestantList from "./ContestantList";
import type { ContestantForm } from "../../hooks/useContestantForm";
import type { SetupElection } from "../../types/electionSetupTypes";
import AdminFormDetails from "../AdminFormDetails";
import setupStyles from "../setup/Setup.module.css";
import styles from "../users/AdminUsers.module.css";

interface ContestantStepProps {
  form: ContestantForm;
  election: SetupElection;
  /** Called after a contestant was deleted. */
  onDeleted: () => void;
}

/** Adds contestants to the chosen election, and edits or deletes those it has. */
export default function ContestantStep({
  form,
  election,
  onDeleted,
}: ContestantStepProps) {
  const { isSaving, deleteContestant } = useManagementActions();
  const contestants = election.ballot.flatMap(({ position, contestants }) =>
    contestants.map((contestant) => ({ ...contestant, position })),
  );

  const handleDelete = async (contestant: StandingContestant) => {
    if (!(await deleteContestant(election.election_id, contestant))) return;
    // It may say that this contestant was just saved.
    form.clearSuccess();
    if (form.original?.contestant_id === contestant.contestant_id) {
      form.stopEditing();
    }
    onDeleted();
  };

  return (
    <div className={setupStyles.stack}>
      <AdminFormDetails form={form} />
      {contestants.length > 0 && (
        <>
          <hr className={styles.groove} />
          <ContestantList
            contestants={contestants}
            isConcluded={election.status === "active_election_ended"}
            isSaving={isSaving || form.isSaving}
            onEdit={form.edit}
            onDelete={(contestant) => void handleDelete(contestant)}
          />
        </>
      )}
    </div>
  );
}
