import { LoadStatus } from "features/election-manager-dashboard/components/ElectionManagerDashboard/LoadStatus";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "features/election-manager-dashboard/components/ui/Card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "features/election-manager-dashboard/components/ui/Tabs";
import {
  useElectionVoters,
  VOTERS_URL,
} from "features/election-manager-dashboard/hooks/useElectionVoters";

import { VoterEmailForm } from "./VoterEmailForm";
import { VoterFileForm } from "./VoterFileForm";
import { VoterList } from "./VoterList";

interface VotersSectionProps {
  electionId: string;
  /** Called after the voter list is changed. */
  onVotersChanged: () => void;
}

export const VotersSection = ({
  electionId,
  onVotersChanged,
}: VotersSectionProps) => {
  const { emails, hasError, isSaving, reload, save } = useElectionVoters(
    electionId,
    onVotersChanged,
  );
  const formProps = { electionId, isSaving, onSave: save };

  const removeVoter = (email: string) =>
    save({
      params: {
        method: "DELETE",
        url: VOTERS_URL,
        data: { electionId, email },
      },
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Voters</CardTitle>
        <CardDescription>
          Choose who can vote. They sign in with the email on this list.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Tabs defaultValue="email">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">Add by email</TabsTrigger>
            <TabsTrigger value="file">Import a file</TabsTrigger>
          </TabsList>
          <TabsContent value="email" className="mt-4">
            <VoterEmailForm {...formProps} />
          </TabsContent>
          <TabsContent value="file" className="mt-4">
            <VoterFileForm {...formProps} />
          </TabsContent>
        </Tabs>
        {emails ? (
          <VoterList
            emails={emails}
            isSaving={isSaving}
            onRemove={removeVoter}
          />
        ) : (
          <LoadStatus
            label="the voter list"
            hasError={hasError}
            onRetry={reload}
          />
        )}
      </CardContent>
    </Card>
  );
};
