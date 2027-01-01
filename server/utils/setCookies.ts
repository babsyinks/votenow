import { Response } from "express";

import {
  ACCESS_TOKEN_LIFETIME,
  REFRESH_TOKEN_LIFETIME,
} from "../config/tokenLifetimes";

type CookieSettings = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax" | "strict" | "none";
  maxAge?: number;
};

/** What every cookie has in common. Without a maxAge, it goes when the browser closes. */
export const cookieSettings: CookieSettings = {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
};

if (process.env.NODE_ENV === "production") {
  cookieSettings.secure = true;
  cookieSettings.sameSite = "none";
}

/**
 * Sets an access token as an HTTP-only cookie.
 *
 * @param res - Express response object
 * @param accessToken - The JWT access token
 */
export function setAccessTokenOnCookie({
  res,
  accessToken,
}: {
  res: Response;
  accessToken: string;
}) {
  const settings: CookieSettings = {
    ...cookieSettings,
    maxAge: ACCESS_TOKEN_LIFETIME * 1000,
  };
  return res.cookie("access_token", accessToken, settings);
}

/**
 * Sets a refresh token as an HTTP-only cookie.
 *
 * @param res - Express response object
 * @param refreshToken - The JWT refresh token
 */
export function setRefreshTokenOnCookie({
  res,
  refreshToken,
}: {
  res: Response;
  refreshToken: string;
}) {
  const settings: CookieSettings = {
    ...cookieSettings,
    maxAge: REFRESH_TOKEN_LIFETIME * 1000,
  };
  return res.cookie("refresh_token", refreshToken, settings);
}
