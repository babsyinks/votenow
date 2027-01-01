import ContestantStep from "features/admin/components/contestants/ContestantStep";
import PositionsStep from "features/admin/components/setup/PositionsStep";
import SetupSteps from "features/admin/components/setup/SetupSteps";
import { useContestantForm } from "features/admin/hooks/useContestantForm";
import { useElectionPositions } from "features/admin/hooks/useElectionPositions";
import { useElectionSetup } from "features/admin/hooks/useElectionSetup";

/** Lets admins choose or create an election, then set up its positions and contestants. */
export default function Admin() {
  const setup = useElectionSetup();
  const { election, reloadElections } = setup;
  const electionPositions = useElectionPositions(election, reloadElections);
  const { positions } = electionPositions;
  const form = useContestantForm({
    electionId: election?.election_id,
    positions,
    onSaved: reloadElections,
  });

  return (
    <SetupSteps
      setup={setup}
      pageSteps={[
        {
          title: "Add the positions",
          label: "Positions",
          value:
            positions.length > 0 ? `${positions.length} added` : "None yet",
          isReachable: Boolean(election),
          render: (navigation) => (
            <PositionsStep
              electionPositions={electionPositions}
              {...navigation}
            />
          ),
        },
        {
          title: form.original ? "Edit a contestant" : "Add a contestant",
          label: "Contestant",
          value: form.fullName || "New contestant",
          isReachable: positions.length > 0,
          render: () =>
            election && (
              <ContestantStep
                form={form}
                election={election}
                onDeleted={reloadElections}
              />
            ),
        },
      ]}
    />
  );
}
