import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { useCallback, useEffect, useState } from "react";

/** Loads a list for admins from a URL, and searches it by name. */
export const useManagedList = <TList>(url: string) => {
  const [name, setName] = useState("");
  const { response, error, triggerRequest } = useAxios<TList>();
  const { isPending, track } = usePending();

  const reload = useCallback(
    () => triggerRequest({ params: { method: "GET", url, params: { name } } }),
    [name, triggerRequest, url],
  );

  useEffect(() => {
    void track(reload());
  }, [reload, track]);

  /** Loads the list again if something was changed. Resolves to whether it was. */
  const reloadAfter = async (change: Promise<boolean>) => {
    const isChanged = await change;
    if (isChanged) await reload();
    return isChanged;
  };

  return {
    list: response,
    /** Whether it is loading for the first time or searching. */
    isSearching: isPending,
    error,
    /** The name being searched for. Empty when everything is listed. */
    name,
    search: setName,
    reloadAfter,
  };
};
