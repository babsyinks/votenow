import AdminFormDetails from "features/admin/components/AdminFormDetails";
import SetupSteps from "features/admin/components/setup/SetupSteps";
import { useContestantForm } from "features/admin/hooks/useContestantForm";
import { useElectionSetup } from "features/admin/hooks/useElectionSetup";

/** Lets admins choose or create an election, then add its contestants. */
export default function Admin() {
  const setup = useElectionSetup();
  const form = useContestantForm(setup.election?.election_id);

  return (
    <SetupSteps
      setup={setup}
      lastStep={{
        title: "Add a contestant",
        label: "Contestant",
        value: form.fullName || "New contestant",
      }}
    >
      <AdminFormDetails form={form} />
    </SetupSteps>
  );
}
