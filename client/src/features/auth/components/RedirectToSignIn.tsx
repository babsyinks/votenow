import { useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";

/** Sends people to sign in, and brings them back to this page afterwards. */
export default function RedirectToSignIn() {
  const { pathname } = useLocation();
  // Navigate starts over whenever it gets a new object, even while the sign-in page is loading
  const state = useMemo(() => ({ from: pathname }), [pathname]);

  return <Navigate to="/signin" replace state={state} />;
}
