import { useState } from "react";
import { useAxios } from "hooks/useAxios";
import getOptions from "../helpers/options";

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
  post: getOptions()[0].optionValue,
  manifesto: "",
  picture: null,
};

/** Holds the details of a new contestant and adds them to an election. */
export const useContestantForm = (electionId = "") => {
  const [contestant, setContestant] = useState(EMPTY_CONTESTANT);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const { error, triggerRequest } = useAxios();
  const fullName = `${contestant.firstName} ${contestant.surname}`.trim();

  const change = (changes: Partial<NewContestant>) => {
    setSuccessMessage("");
    setContestant((current) => ({ ...current, ...changes }));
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
    setContestant(EMPTY_CONTESTANT);
    setSuccessMessage(`${fullName} was added.`);
  };

  return {
    contestant,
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
