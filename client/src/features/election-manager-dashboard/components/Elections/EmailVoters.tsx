import { LoadStatus } from "features/election-manager-dashboard/components/ElectionManagerDashboard/LoadStatus";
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

interface EmailVotersProps {
  electionId: string;
  /** Called after the voter list is changed. */
  onVotersChanged: () => void;
}

/** The people who can vote with an account, by their email. */
export const EmailVoters = ({
  electionId,
  onVotersChanged,
}: EmailVotersProps) => {
  const { emails, hasError, isSaving, reload, save } = useElectionVoters(
    electionId,
    onVotersChanged,
  );

  const removeVoter = (email: string) =>
    save({
      params: {
        method: "DELETE",
        url: VOTERS_URL,
        data: { electionId, email },
      },
    });

  return (
    <>
      <Tabs defaultValue="email">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="email">Add by email</TabsTrigger>
          <TabsTrigger value="file">Import a file</TabsTrigger>
        </TabsList>
        <TabsContent value="email" className="mt-4">
          <VoterEmailForm
            electionId={electionId}
            isSaving={isSaving}
            onSave={save}
          />
        </TabsContent>
        <TabsContent value="file" className="mt-4">
          <VoterFileForm
            url={`${VOTERS_URL}/import?electionId=${encodeURIComponent(electionId)}`}
            hint={
              'Voters are read from the column titled "Email". The responses to a Google Form ' +
              "work too: download them as a CSV file."
            }
            isSaving={isSaving}
            onSave={save}
            describeSkipped={({ skippedCount }) =>
              skippedCount
                ? `Rows skipped because they have no valid email: ${skippedCount}`
                : undefined
            }
          />
        </TabsContent>
      </Tabs>
      {emails ? (
        <VoterList emails={emails} isSaving={isSaving} onRemove={removeVoter} />
      ) : (
        <LoadStatus
          label="the voter list"
          hasError={hasError}
          onRetry={reload}
        />
      )}
    </>
  );
};
