import { useSelector } from "react-redux";

import { userAuth, userIsAdmin } from "../userAuthSlice";

/**
 * Returns where to send a user once they are signed in: the admin page for admins and the
 * dashboard for everyone else. Returns an empty string while the user is signed out.
 */
const useStatusOfElectionRedirect = (): string => {
  const userIsAuthenticated = useSelector(userAuth);
  const isAdmin = useSelector(userIsAdmin);

  if (!userIsAuthenticated) return "";
  return isAdmin ? "/admin" : "/dashboard";
};

export default useStatusOfElectionRedirect;
