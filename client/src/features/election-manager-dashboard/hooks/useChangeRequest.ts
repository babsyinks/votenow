import { useAxios, type UseAxiosReturn } from "hooks/useAxios";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type ChangeRequest = Parameters<UseAxiosReturn["triggerRequest"]>[0];

/**
 * Sends requests that change something. When one fails, a toast with the given title says why.
 * Forms leave out the title and show `errorMessage` in a FormError instead.
 */
export const useChangeRequest = <T = unknown>(failureTitle?: string) => {
  const [isSaving, setIsSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const {
    error,
    clearError: clearRequestError,
    triggerRequest,
  } = useAxios<T>();

  useEffect(() => {
    if (error && failureTitle) {
      toast.error(failureTitle, { description: error.message });
    }
  }, [error, failureTitle]);

  const clearError = () => {
    setProblem("");
    clearRequestError();
  };

  /** Resolves to the response, or to null when the change could not be made. */
  const send = async (request: ChangeRequest, successMessage?: string) => {
    clearError();
    setIsSaving(true);
    const response = await triggerRequest(request);
    setIsSaving(false);
    if (response && successMessage) toast.success(successMessage);
    return response;
  };

  return {
    isSaving,
    send,
    /** Why the last change could not be made, until it is cleared or another one is sent. */
    errorMessage: problem || error?.message,
    /** Sets the error message to a problem that was found without asking the server. */
    showError: setProblem,
    clearError,
  };
};
