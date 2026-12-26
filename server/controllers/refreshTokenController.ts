import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import generateCustomError from "../utils/generateCustomError";
import { setAccessTokenOnCookie } from "../utils/setCookies";
import { generateAccessToken } from "../utils/tokenGenerators";

interface RefreshTokenPayload extends JwtPayload {
  user?: { user_id?: string };
}

/**
 * Handles refresh token flow by verifying refresh_token cookie and
 * issuing a new access token if valid.
 */
export const refreshToken = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const refreshToken = req.cookies.refresh_token;
    if (!refreshToken) {
      generateCustomError("Token Refresh Unauthorized!", 403);
    }

    // Verify the refresh token using the secret
    const decoded = jwt.verify(
      refreshToken as string,
      process.env.REFRESH_TOKEN_SECRET as string,
    ) as RefreshTokenPayload | null;

    const user_id = decoded?.user?.user_id;
    if (!user_id) {
      generateCustomError("Token Refresh Unauthorized!", 403);
      return;
    }

    // Generate a new access token for this user
    const accessToken = generateAccessToken({ user_id });

    // Set cookie and send response
    setAccessTokenOnCookie({ res: res.status(200), accessToken }).json({
      success: true,
    });
  } catch (err) {
    next(err);
  }
};
