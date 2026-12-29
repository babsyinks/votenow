import type { KeyVoter } from "../models/keyVoter";
import type { UserAttributesWithRoles } from "../models/user";

declare global {
  namespace Express {
    interface Request {
      user?: UserAttributesWithRoles;
      /** The election named in the request, set by checkAuthorizationStatus. */
      electionId?: string;
      /** Who signed in to this election with a Voter ID and Key, set by checkVoterStatus. */
      keyVoter?: KeyVoter;
    }
  }
}
