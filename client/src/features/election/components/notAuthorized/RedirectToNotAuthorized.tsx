import { useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";

/** Sends people away from an election's page that they may not open, and tells them why. */
export default function RedirectToNotAuthorized({
  electionName,
}: {
  electionName: string;
}) {
  const { pathname } = useLocation();
  // Navigate starts over whenever it gets a new object, even while the next page is loading
  const state = useMemo(
    () => ({ from: pathname, electionName }),
    [electionName, pathname],
  );

  return <Navigate to="/not-authorized" replace state={state} />;
}
