import AdminFormDetails from "features/admin/components/AdminFormDetails";
import PositionsStep from "features/admin/components/setup/PositionsStep";
import SetupSteps from "features/admin/components/setup/SetupSteps";
import { useContestantForm } from "features/admin/hooks/useContestantForm";
import { useElectionPositions } from "features/admin/hooks/useElectionPositions";
import { useElectionSetup } from "features/admin/hooks/useElectionSetup";

/** Lets admins choose or create an election, then add its positions and contestants. */
export default function Admin() {
  const setup = useElectionSetup();
  const electionPositions = useElectionPositions(setup.election);
  const { positions, lockPosition } = electionPositions;
  const form = useContestantForm({
    electionId: setup.election?.election_id,
    positions,
    onAdded: lockPosition,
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
          isReachable: Boolean(setup.election),
          render: (navigation) => (
            <PositionsStep
              electionPositions={electionPositions}
              {...navigation}
            />
          ),
        },
        {
          title: "Add a contestant",
          label: "Contestant",
          value: form.fullName || "New contestant",
          isReachable: positions.length > 0,
          render: () => <AdminFormDetails form={form} />,
        },
      ]}
    />
  );
}
