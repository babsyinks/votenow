import type { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import { canCreateOrganizations } from "../config/plans";
import { Election, User, UserOrganization } from "../models";
import type { UserAttributesWithRoles } from "../models/user";

// Define a type for the decoded JWT payload
interface AuthTokenPayload extends JwtPayload {
  user: {
    user_id: string;
  };
}

type DenyIfUnauthorized = (context: {
  req: Request;
  res: Response;
  user: UserAttributesWithRoles;
}) => Promise<boolean>;

/**
 * Middleware to check if the user is authenticated.
 */
const checkAuthenticationStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  await _handleAuth("authentication")(req, res, next);
};

/**
 * Middleware to check if the user is an admin or an election manager in the
 * organization targeted by the request.
 */
const checkAuthorizationStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  await _handleAuth("authorization")(req, res, next);
};

/**
 * Middleware to check if the user is an admin.
 */
const checkAdminStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  await _handleAuth(
    "authorization",
    _denyAuthorizationUnless(({ role }) => role === "admin"),
  )(req, res, next);
};

/**
 * Middleware to check if the user is an admin or on a paid plan. It says nothing about which
 * organizations they manage; use checkAuthorizationStatus for that.
 */
const checkPaidPlanStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  await _handleAuth(
    "authorization",
    _denyAuthorizationUnless(({ plan }) => canCreateOrganizations(plan)),
  )(req, res, next);
};

/**
 * Shared handler for both authentication and authorization checks. For authorization,
 * denyIfUnauthorized sends the error response and resolves to true when access is denied.
 */
function _handleAuth(
  statusType: "authentication" | "authorization",
  denyIfUnauthorized: DenyIfUnauthorized = _denyAuthorizationIfNotManager,
) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const statusObj = _getAuthStatusObject(statusType);

    try {
      const token = req.cookies.access_token;
      const user = await _retrieveUser(token);
      if (!token || !user) {
        // 401 even for authorization checks: it tells the client to refresh the session and retry.
        res
          .status(401)
          .json({ [statusObj.type]: false, error: statusObj.message });
        return;
      }

      if (statusType === "authorization") {
        const denied = await denyIfUnauthorized({
          req,
          res,
          user,
        });
        if (denied) return;
      }
      req.user = user;
      next();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      res.status(401).json({ [statusObj.type]: false, error: message });
    }
  };
}

/**
 * Restricts access to admins and election managers for their own organizations.
 */
async function _denyAuthorizationIfNotManager({
  req,
  res,
  user,
}: {
  req: Request;
  res: Response;
  user: UserAttributesWithRoles;
}): Promise<boolean> {
  const body = req.body as
    | { electionId?: string; election_id?: string; organizationId?: string }
    | undefined;
  const queryElectionId =
    typeof req.query.electionId === "string" ? req.query.electionId : undefined;
  const targetElectionId =
    body?.electionId || body?.election_id || queryElectionId;
  // Controllers must act on this election: the request could name others that weren't checked.
  req.electionId = targetElectionId;
  if (user.role === "admin") return false;

  const organizationId =
    req.params.id || req.params.organizationId || body?.organizationId;
  let resourceOrganizationId = organizationId;

  if (targetElectionId) {
    const election = await Election.findByPk(targetElectionId);
    if (
      !election ||
      (organizationId && election.organization_id !== organizationId)
    ) {
      return _denyAuthorization({ res, user });
    }
    resourceOrganizationId = election.organization_id;
  }

  if (!resourceOrganizationId) {
    res.status(400).json({
      authorized: false,
      error: "An organization or election ID is required.",
    });
    return true;
  }

  const membership = await UserOrganization.findOne({
    where: {
      user_id: user.user_id,
      organization_id: resourceOrganizationId,
      role: "election-manager",
    },
  });

  if (!membership) {
    return _denyAuthorization({ res, user });
  }

  return false;
}

/**
 * Restricts access using only the user's own details.
 */
function _denyAuthorizationUnless(
  isAllowed: (user: UserAttributesWithRoles) => boolean,
): DenyIfUnauthorized {
  return async ({ res, user }) =>
    isAllowed(user) ? false : _denyAuthorization({ res, user });
}

function _denyAuthorization({
  res,
  user,
}: {
  res: Response;
  user: UserAttributesWithRoles;
}): true {
  res.status(403).json({
    authorized: false,
    error: `${user.username} is unauthorized to access this resource.`,
  });
  return true;
}

/**
 * Returns appropriate auth error message depending on type.
 */
function _getAuthStatusObject(statusType: "authentication" | "authorization") {
  const authObj = {
    authentication: {
      message: "authentication failed!",
      type: "authenticated",
    },
    authorization: {
      message: "authorization denied!",
      type: "authorized",
    },
  };
  return authObj[statusType];
}

/**
 * Retrieves user from the access token.
 */
async function _retrieveUser(
  token?: string,
): Promise<UserAttributesWithRoles | null> {
  if (!token) return null;
  const authObj = jwt.verify(
    token,
    process.env.ACCESS_TOKEN_SECRET as string,
  ) as AuthTokenPayload;

  const { user_id } = authObj.user;
  if (!user_id) return null;

  const user = await User.findOne({ where: { user_id } });
  return user ? user.toJSON() : null;
}

export {
  checkAdminStatus,
  checkAuthenticationStatus,
  checkAuthorizationStatus,
  checkPaidPlanStatus,
};
