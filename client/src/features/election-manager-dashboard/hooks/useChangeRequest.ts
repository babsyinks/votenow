import { useAxios, type UseAxiosReturn } from "hooks/useAxios";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type ChangeRequest = Parameters<UseAxiosReturn["triggerRequest"]>[0];

/**
 * Sends requests that change something. When one fails, a toast with the given title says why.
 */
export const useChangeRequest = <T = unknown>(failureTitle: string) => {
  const [isSaving, setIsSaving] = useState(false);
  const { error, triggerRequest } = useAxios<T>();

  useEffect(() => {
    if (error) toast.error(failureTitle, { description: error.message });
  }, [error, failureTitle]);

  /** Resolves to the response, or to null when the change could not be made. */
  const send = async (request: ChangeRequest, successMessage?: string) => {
    setIsSaving(true);
    const response = await triggerRequest(request);
    setIsSaving(false);
    if (response && successMessage) toast.success(successMessage);
    return response;
  };

  return { isSaving, send };
};
