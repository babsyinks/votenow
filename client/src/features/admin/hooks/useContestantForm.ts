import { useState } from "react";
import { useAxios } from "hooks/useAxios";

interface NewContestant {
  surname: string;
  firstName: string;
  post: string;
  manifesto: string;
  picture: File | null;
}

const EMPTY_CONTESTANT: NewContestant = {
  surname: "",
  firstName: "",
  post: "",
  manifesto: "",
  picture: null,
};

interface ContestantFormOptions {
  electionId?: string;
  /** The positions the contestant can stand for. */
  positions: string[];
  /** Called with the position of every contestant that was added. */
  onAdded: (position: string) => void;
}

/** Holds the details of a new contestant and adds them to an election. */
export const useContestantForm = ({
  electionId = "",
  positions,
  onAdded,
}: ContestantFormOptions) => {
  const [details, setDetails] = useState(EMPTY_CONTESTANT);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const { error, triggerRequest } = useAxios();
  // The chosen position may have been renamed or removed since, or belong to another election.
  const post = positions.includes(details.post) ? details.post : "";
  const contestant: NewContestant = { ...details, post };
  const fullName = `${contestant.firstName} ${contestant.surname}`.trim();

  const change = (changes: Partial<NewContestant>) => {
    setSuccessMessage("");
    setDetails((current) => ({ ...current, ...changes }));
  };

  const submit = async () => {
    const data = new FormData();
    Object.entries(contestant).forEach(([key, value]) => data.set(key, value));
    data.set("election_id", electionId);

    setIsSaving(true);
    const added = await triggerRequest({
      params: {
        method: "POST",
        url: `/api/v1/election/contestants?electionId=${encodeURIComponent(electionId)}`,
        data,
        headers: { "Content-Type": "multipart/form-data" },
      },
      useDefaultJsonHeader: false,
    });
    setIsSaving(false);
    if (!added) return;
    onAdded(post);
    setDetails(EMPTY_CONTESTANT);
    setSuccessMessage(`${fullName} was added.`);
  };

  return {
    contestant,
    positions,
    fullName,
    isComplete: Boolean(electionId) && Object.values(contestant).every(Boolean),
    isSaving,
    errorMessage: isSaving ? "" : error?.message,
    successMessage,
    change,
    submit,
  };
};

export type ContestantForm = ReturnType<typeof useContestantForm>;
