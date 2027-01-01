import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { usePending } from "hooks/usePending";
import { Trash2 } from "lucide-react";

interface VoterProps {
  email: string;
  isSaving: boolean;
  onRemove: (email: string) => Promise<unknown>;
}

const Voter = ({ email, isSaving, onRemove }: VoterProps) => {
  const { isPending, track } = usePending();
  return (
    <li className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-blue-50 py-1.5 pl-4 pr-1.5">
      <span className="min-w-0 break-words">{email}</span>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Remove ${email}`}
        disabled={isSaving}
        aria-busy={isPending}
        onClick={() => void track(onRemove(email))}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </li>
  );
};

interface VoterListProps extends Omit<VoterProps, "email"> {
  emails: string[];
}

export const VoterList = ({ emails, ...rowProps }: VoterListProps) => {
  if (emails.length === 0) {
    return (
      <p className="rounded-2xl bg-blue-50 p-5">
        There is no voter list yet, so anyone who signs in can vote. Once you
        add someone, only the people on the list can.
      </p>
    );
  }
  return (
    <section aria-label="Voter list" className="flex flex-col gap-3">
      <h3 className="font-bold">
        {emails.length.toLocaleString()}{" "}
        {emails.length === 1 ? "person" : "people"} can vote
      </h3>
      <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto">
        {emails.map((email) => (
          <Voter key={email} email={email} {...rowProps} />
        ))}
      </ul>
    </section>
  );
};
