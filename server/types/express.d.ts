import type { UserAttributesWithRoles } from "../models/user";

declare global {
  namespace Express {
    interface Request {
      user?: UserAttributesWithRoles;
      /** The election named in the request, set by checkAuthorizationStatus. */
      electionId?: string;
    }
  }
}
