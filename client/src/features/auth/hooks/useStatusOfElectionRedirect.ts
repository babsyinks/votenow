import { useSelector } from "react-redux";

import { userAuth, userIsAdmin } from "../userAuthSlice";

/**
 * Returns where to send a user once they are signed in: the page they came from, if any, or else
 * the admin page for admins and the dashboard for everyone else. Admins who came from the election
 * manager dashboard still go to the admin page. Returns an empty string while the user is signed
 * out.
 */
const useStatusOfElectionRedirect = (returnTo?: string): string => {
  const userIsAuthenticated = useSelector(userAuth);
  const isAdmin = useSelector(userIsAdmin);

  if (!userIsAuthenticated) return "";
  if (isAdmin && returnTo === "/election-manager-dashboard") return "/admin";
  return returnTo || (isAdmin ? "/admin" : "/dashboard");
};

export default useStatusOfElectionRedirect;
