/**
 * How long each session token and its cookie last, in seconds. The client uses the refresh token to
 * get a new access token whenever the short-lived one expires.
 */
export const ACCESS_TOKEN_LIFETIME = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_LIFETIME = 7 * 24 * 60 * 60; // 7 days

/** How long people who sign in with a Voter ID and Key can vote before doing so again. */
export const VOTER_TOKEN_LIFETIME = 2 * 60 * 60; // 2 hours
