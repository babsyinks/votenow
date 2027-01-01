import type { Profile } from "../types/profileTypes";

/** Returns a user's first and last name, or their username when they have neither. */
export const getFullName = ({ firstname, lastname, username }: Profile) =>
  [firstname, lastname].filter(Boolean).join(" ") || username;
