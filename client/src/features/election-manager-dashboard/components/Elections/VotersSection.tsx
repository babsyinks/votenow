import { KeyVoters } from "features/election-manager-dashboard/components/KeyVoters/KeyVoters";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "features/election-manager-dashboard/components/ui/Card";
import type { Election } from "features/election-manager-dashboard/types/election.type";

import { EmailVoters } from "./EmailVoters";
import { SignInMethodField } from "./SignInMethodField";

interface VotersSectionProps {
  election: Election;
  /** Called after the voter list, or how voters sign in, is changed. */
  onChange: () => void | Promise<void>;
}

export const VotersSection = ({ election, onChange }: VotersSectionProps) => {
  const { id, status, signInMethod } = election;
  const usesKeys = signInMethod === "voter_key";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Voters</CardTitle>
        <CardDescription>
          {usesKeys
            ? "Choose who can vote. Each person gets their own Voter ID and Key."
            : "Choose who can vote. They sign in with the email on this list."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {status !== "live" && (
          <SignInMethodField
            electionId={id}
            signInMethod={signInMethod}
            onChange={onChange}
          />
        )}
        {usesKeys ? (
          <KeyVoters election={election} onVotersChanged={onChange} />
        ) : (
          <EmailVoters electionId={id} onVotersChanged={onChange} />
        )}
      </CardContent>
    </Card>
  );
};
