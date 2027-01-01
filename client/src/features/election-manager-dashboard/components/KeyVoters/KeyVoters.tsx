import { LoadStatus } from "features/election-manager-dashboard/components/ElectionManagerDashboard/LoadStatus";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "features/election-manager-dashboard/components/ui/Tabs";
import { useKeyVoters } from "features/election-manager-dashboard/hooks/useKeyVoters";
import type { Election } from "features/election-manager-dashboard/types/election.type";

import { KeyActions } from "./KeyActions";
import { KeyVoterForm } from "./KeyVoterForm";
import { KeyVoterImport } from "./KeyVoterImport";
import { KeyVoterList } from "./KeyVoterList";

interface KeyVotersProps {
  election: Election;
  /** Called after someone is added to or removed from the voter list. */
  onVotersChanged: () => void;
}

/** The people who can vote with a Voter ID and Key, and what is needed to give them their keys. */
export const KeyVoters = ({ election, onVotersChanged }: KeyVotersProps) => {
  const { list, hasError, reload } = useKeyVoters(election.id);

  if (!list) {
    return (
      <LoadStatus label="the voter list" hasError={hasError} onRetry={reload} />
    );
  }

  const handleVotersChanged = () => {
    void reload();
    onVotersChanged();
  };
  const formProps = { electionId: election.id, onAdded: handleVotersChanged };

  return (
    <>
      <Tabs defaultValue="one">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="one">Add one voter</TabsTrigger>
          <TabsTrigger value="file">Import a file</TabsTrigger>
        </TabsList>
        <TabsContent value="one" className="mt-4">
          <KeyVoterForm {...formProps} />
        </TabsContent>
        <TabsContent value="file" className="mt-4">
          <KeyVoterImport {...formProps} />
        </TabsContent>
      </Tabs>
      <KeyActions election={election} list={list} onKeysChanged={reload} />
      <KeyVoterList
        election={election}
        list={list}
        onKeysChanged={reload}
        onRemoved={handleVotersChanged}
      />
    </>
  );
};
