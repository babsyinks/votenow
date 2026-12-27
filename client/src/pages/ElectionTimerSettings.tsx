import { format } from "date-fns";
import SetupSteps from "features/admin/components/setup/SetupSteps";
import { useElectionSetup } from "features/admin/hooks/useElectionSetup";
import ElectionTimerSettingsStep from "features/timer/components/timerSettings/ElectionTimerSettingsStep";
import { useElectionTimer } from "features/timer/hooks/useElectionTimer";

/** Lets admins choose or create an election, then set or cancel when voting opens and closes. */
export default function ElectionTimerSettings() {
  const setup = useElectionSetup();
  const timer = useElectionTimer(setup.election?.election_id);

  return (
    <SetupSteps
      setup={setup}
      pageSteps={[
        {
          title: "Set the election schedule",
          label: "Schedule",
          value: timer.startDate
            ? format(timer.startDate, "d MMM yyyy")
            : "Not set yet",
          isReachable: Boolean(setup.election),
          render: () => <ElectionTimerSettingsStep timer={timer} />,
        },
      ]}
    />
  );
}
