import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect, useState } from "react";

/** Loads a list for admins from a URL, and searches it by name. */
export const useManagedList = <TList>(url: string) => {
  const [name, setName] = useState("");
  const { response, error, triggerRequest } = useAxios<TList>();

  const reload = useCallback(
    () => triggerRequest({ params: { method: "GET", url, params: { name } } }),
    [name, triggerRequest, url],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  /** Loads the list again if something was changed. Resolves to whether it was. */
  const reloadAfter = async (change: Promise<boolean>) => {
    const isChanged = await change;
    if (isChanged) await reload();
    return isChanged;
  };

  return {
    list: response,
    error,
    /** The name being searched for. Empty when everything is listed. */
    name,
    search: setName,
    reloadAfter,
  };
};
