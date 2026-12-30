import { VoterFileForm } from "features/election-manager-dashboard/components/Elections/VoterFileForm";
import { KEY_VOTERS_URL } from "features/election-manager-dashboard/helpers/keyDelivery";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import type { SkippedRow } from "features/election-manager-dashboard/types/keyVoter.type";
import { useState } from "react";

interface KeyVoterImportProps {
  electionId: string;
  onAdded: () => void;
}

interface ImportedVoters {
  addedCount: number;
  skipped: SkippedRow[];
}

const countRows = (count: number) => `${count} ${count === 1 ? "row" : "rows"}`;

/** Adds the voters in a file, and lists the rows that need a correction first. */
export const KeyVoterImport = ({
  electionId,
  onAdded,
}: KeyVoterImportProps) => {
  const [skipped, setSkipped] = useState<SkippedRow[]>([]);
  const { isSaving, send, errorMessage, clearError } =
    useChangeRequest<ImportedVoters>();

  const handleSave = async (request: Parameters<typeof send>[0]) => {
    setSkipped([]);
    const saved = await send(request);
    if (saved) {
      setSkipped(saved.skipped);
      if (saved.addedCount > 0) onAdded();
    }
    return saved;
  };

  return (
    <div className="flex flex-col gap-4">
      <VoterFileForm
        url={`${KEY_VOTERS_URL}/import?electionId=${encodeURIComponent(electionId)}`}
        hint={
          'Use columns titled "Name", "Phone" and "Email". Each voter needs a phone number or an ' +
          "email. Numbers outside Nigeria need a country code, such as +44."
        }
        isSaving={isSaving}
        errorMessage={errorMessage}
        onFileChange={clearError}
        onSave={handleSave}
        describeSkipped={(saved) =>
          saved.skipped.length > 0
            ? `${countRows(saved.skipped.length)} skipped. They are listed under the file.`
            : undefined
        }
      />
      {skipped.length > 0 && (
        <section
          aria-label="Skipped rows"
          className="flex flex-col gap-2 rounded-2xl bg-amber-50 p-4"
        >
          <h3 className="font-bold">{countRows(skipped.length)} skipped</h3>
          <ul className="flex max-h-60 flex-col gap-1 overflow-y-auto">
            {skipped.map(({ row, reason }) => (
              <li key={row} className="break-words">
                Row {row}: {reason}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
