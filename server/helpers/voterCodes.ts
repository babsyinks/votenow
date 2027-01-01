import crypto from "crypto";

import { customAlphabet } from "nanoid";

export const VOTER_CODE_LENGTH = 8;
export const KEY_LENGTH = 8;

// Without the characters people mix up: 0 and O, and 1, I and L.
const KEY_CHARACTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

const generateDigits = customAlphabet("0123456789", VOTER_CODE_LENGTH);

export const generateKey = customAlphabet(KEY_CHARACTERS, KEY_LENGTH);

/** Makes a "Voter ID" that isn't taken yet, and marks it as taken. */
export const generateVoterCode = (takenCodes: Set<string>): string => {
  let code = generateDigits();
  // Excel would drop a leading 0 if someone copies the code into a number cell.
  while (code.startsWith("0") || takenCodes.has(code)) code = generateDigits();
  takenCodes.add(code);
  return code;
};

/** Reads codes the way people type them: in any letter case, with spaces or dashes. */
export const normalizeCode = (typed: string): string =>
  typed.replace(/[\s-]/g, "").toUpperCase();

/** Splits a key so it is easier to read and type, e.g. "K7PM-9QXT". */
export const formatKey = (key: string): string =>
  `${key.slice(0, KEY_LENGTH / 2)}-${key.slice(KEY_LENGTH / 2)}`;

/** Tells if keys can be made. Without the secret there is no safe way to save them. */
export const canMakeKeys = (): boolean => Boolean(process.env.VOTER_KEY_SECRET);

/**
 * Hashes a voter's key for saving. The secret keeps the short keys from being guessed by someone
 * who only has the database.
 */
export const hashKey = (keyVoterId: string, key: string): string => {
  const secret = process.env.VOTER_KEY_SECRET;
  if (!secret) throw new Error("VOTER_KEY_SECRET is not set");
  return crypto
    .createHmac("sha256", secret)
    .update(`${keyVoterId}:${key}`)
    .digest("hex");
};
