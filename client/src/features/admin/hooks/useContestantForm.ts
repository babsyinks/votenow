import { isSamePosition } from "features/election-manager-dashboard/helpers/positionEditor";
import type { StandingContestant } from "features/election-manager-dashboard/types/election.type";
import { useAxios } from "hooks/useAxios";
import { useState } from "react";

const CONTESTANTS_URL = "/api/v1/election/contestants";

interface ContestantDetails {
  surname: string;
  firstName: string;
  post: string;
  manifesto: string;
  profile: string;
  picture: File | null;
}

const EMPTY_CONTESTANT: ContestantDetails = {
  surname: "",
  firstName: "",
  post: "",
  manifesto: "",
  profile: "",
  picture: null,
};

interface ContestantFormOptions {
  electionId?: string;
  /** The positions the contestant can stand for. */
  positions: string[];
  /** Called after a contestant was added or edited. */
  onSaved: () => void;
}

/**
 * Holds the details of a new contestant and adds them to an election. While a contestant is edited,
 * it holds their details instead, and the new contestant's are kept for later.
 */
export const useContestantForm = ({
  electionId = "",
  positions,
  onSaved,
}: ContestantFormOptions) => {
  const [added, setAdded] = useState(EMPTY_CONTESTANT);
  const [edited, setEdited] = useState(EMPTY_CONTESTANT);
  const [editing, setEditing] = useState<{
    electionId: string;
    original: StandingContestant;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const { error, triggerRequest, clearError } = useAxios();
  // Editing stops when another election is chosen.
  const original = editing?.electionId === electionId ? editing.original : null;
  const [details, setDetails] = original
    ? [edited, setEdited]
    : [added, setAdded];
  // The chosen position may have been renamed or removed since, or belong to another election.
  const post =
    positions.find((position) => isSamePosition(position, details.post)) ?? "";
  const contestant: ContestantDetails = { ...details, post };
  const { surname, firstName, profile: _optional, ...rest } = contestant;
  const fullName = `${firstName} ${surname}`.trim();
  // Election managers can add contestants without a picture or manifesto.
  const required = original
    ? [surname.trim(), firstName.trim(), post]
    : [surname, firstName, ...Object.values(rest)];

  const change = (changes: Partial<ContestantDetails>) => {
    clearError();
    setSuccessMessage("");
    setDetails((current) => ({ ...current, ...changes }));
  };

  const stopEditing = () => {
    clearError();
    setEditing(null);
  };

  const edit = (picked: StandingContestant) => {
    clearError();
    setSuccessMessage("");
    setEditing({ electionId, original: picked });
    setEdited({
      surname: picked.surname,
      firstName: picked.firstname,
      post: picked.position,
      manifesto: picked.manifesto,
      profile: picked.profile,
      picture: null,
    });
  };

  const submit = async () => {
    const data = new FormData();
    Object.entries(contestant).forEach(
      ([key, value]) => value !== null && data.set(key, value),
    );
    data.set("election_id", electionId);

    const path = original ? `/${original.contestant_id}` : "";
    setIsSaving(true);
    const saved = await triggerRequest({
      params: {
        method: original ? "PATCH" : "POST",
        url: `${CONTESTANTS_URL}${path}?electionId=${encodeURIComponent(electionId)}`,
        data,
        headers: { "Content-Type": "multipart/form-data" },
      },
      useDefaultJsonHeader: false,
    });
    setIsSaving(false);
    if (!saved) return;
    onSaved();
    if (original) stopEditing();
    else setAdded(EMPTY_CONTESTANT);
    setSuccessMessage(`${fullName} was ${original ? "saved" : "added"}.`);
  };

  return {
    contestant,
    positions,
    fullName,
    /** The contestant being edited, as they were before. Null while adding a new one. */
    original,
    isComplete: Boolean(electionId) && required.every(Boolean),
    isSaving,
    errorMessage: isSaving ? "" : error?.message,
    successMessage,
    clearSuccess: () => setSuccessMessage(""),
    change,
    edit,
    stopEditing,
    submit,
  };
};

export type ContestantForm = ReturnType<typeof useContestantForm>;
