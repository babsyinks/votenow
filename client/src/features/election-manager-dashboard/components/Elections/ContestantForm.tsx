import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { isSamePosition } from "features/election-manager-dashboard/helpers/positionEditor";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import type {
  ContestantTexts,
  StandingContestant,
} from "features/election-manager-dashboard/types/election.type";
import { Save, UserPlus, X } from "lucide-react";
import { useState } from "react";

import { ContestantFields } from "./ContestantFields";

const CONTESTANTS_URL = "/api/v1/election/contestants";
const NO_TEXTS: ContestantTexts = { manifesto: "", profile: "" };

interface ContestantFormProps {
  electionId: string;
  positions: string[];
  /** The contestant to edit. Leave out to add new ones. */
  contestant?: StandingContestant;
  onSaved: () => void;
  onClose: () => void;
}

/**
 * Edits a contestant, or adds them one after another. It clears after each new one instead of
 * closing.
 */
export const ContestantForm = ({
  electionId,
  positions,
  contestant,
  onSaved,
  onClose,
}: ContestantFormProps) => {
  const [position, setPosition] = useState(
    () =>
      positions.find(
        (name) => contestant && isSamePosition(name, contestant.position),
      ) ?? "",
  );
  const [texts, setTexts] = useState<ContestantTexts>({
    manifesto: contestant?.manifesto ?? "",
    profile: contestant?.profile ?? "",
  });
  const { isSaving, send, errorMessage, showError, clearError } =
    useChangeRequest();
  const SubmitIcon = contestant ? Save : UserPlus;

  const changeTexts = (changes: Partial<ContestantTexts>) => {
    clearError();
    setTexts((current) => ({ ...current, ...changes }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const picture = data.get("picture");
    if (picture instanceof File && picture.size === 0) data.delete("picture");
    ["firstName", "surname"].forEach((field) =>
      data.set(field, String(data.get(field)).trim()),
    );
    if (!data.get("firstName") || !data.get("surname") || !position) {
      showError("Please fill in all required fields");
      return;
    }
    data.set("manifesto", texts.manifesto);
    data.set("profile", texts.profile);
    data.set("post", position);
    data.set("election_id", electionId);

    const path = contestant ? `/${contestant.contestant_id}` : "";
    const saved = await send(
      {
        params: {
          method: contestant ? "PATCH" : "POST",
          url: `${CONTESTANTS_URL}${path}?electionId=${encodeURIComponent(electionId)}`,
          data,
        },
        useDefaultJsonHeader: false,
      },
      contestant
        ? "Contestant saved successfully!"
        : "Contestant added successfully!",
    );
    if (!saved) return;
    onSaved();
    if (contestant) {
      onClose();
      return;
    }
    form.reset();
    setPosition("");
    setTexts(NO_TEXTS);
  };

  return (
    <form
      onSubmit={handleSubmit}
      onChange={clearError}
      className="grid gap-4 rounded-2xl bg-blue-50 p-5 lg:grid-cols-2"
    >
      <ContestantFields
        positions={positions}
        position={position}
        onPositionChange={setPosition}
        texts={texts}
        onTextsChange={changeTexts}
        contestant={contestant}
      />
      <FormError message={errorMessage} className="lg:col-span-2" />
      <div className="flex flex-wrap gap-3 lg:col-span-2">
        <Button type="submit" disabled={isSaving} aria-busy={isSaving}>
          <SubmitIcon aria-hidden="true" />
          {isSaving && (contestant ? "Saving..." : "Adding...")}
          {!isSaving && (contestant ? "Save changes" : "Add contestant")}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          <X aria-hidden="true" />
          {contestant ? "Cancel" : "Close"}
        </Button>
      </div>
    </form>
  );
};
