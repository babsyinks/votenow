import isEmail from "validator/lib/isEmail";

import { toInternationalNumber } from "./phoneNumber";
import type { KeyVoterRow, TypedKeyVoter } from "./readKeyVoterFile";
import type { KeyVoterAttributes } from "../models/keyVoter";

export type VoterContacts = Pick<
  KeyVoterAttributes,
  "name" | "phone" | "email"
>;

/** A row that can't go on the voter list, and what is wrong with it. */
export interface SkippedRow {
  row: number;
  reason: string;
}

const MAX_NAME_LENGTH = 255;

/** Explains what is wrong with a voter's details, or returns null. */
const findMistake = (
  typed: TypedKeyVoter,
  { phone, email }: VoterContacts,
  allowNameOnly: boolean,
): string | null => {
  if (typed.phone && !phone) {
    return `"${typed.phone}" is not a valid phone number`;
  }
  if (typed.email && !email) {
    return `"${typed.email}" is not a valid email address`;
  }
  if (typed.name.length > MAX_NAME_LENGTH) return "The name is too long";
  if (phone || email) return null;
  return allowNameOnly && typed.name ? null : "No phone number or email";
};

/**
 * Remembers who is on a list and says if someone is on it already. Voters who can't be contacted
 * are told apart by name.
 */
const createListCheck = (listed: VoterContacts[]) => {
  const phones = new Set<string>();
  const emails = new Set<string>();
  const names = new Set<string>();
  const remember = ({ name, phone, email }: VoterContacts) => {
    if (phone) phones.add(phone);
    if (email) emails.add(email);
    if (!phone && !email && name) names.add(name.toLowerCase());
  };
  listed.forEach(remember);

  return {
    remember,
    findRepeat({ name, phone, email }: VoterContacts): string | null {
      if (phone && phones.has(phone)) {
        return `${phone} is already on the list`;
      }
      if (email && emails.has(email)) {
        return `${email} is already on the list`;
      }
      const isNameOnly = !phone && !email && name;
      return isNameOnly && names.has(name.toLowerCase())
        ? `${name} is already on the list`
        : null;
    },
  };
};

/** Splits typed voters into those who can go on an election's list and those who can't. */
export const checkTypedVoters = (
  rows: KeyVoterRow[],
  listed: VoterContacts[],
  allowNameOnly: boolean,
): { accepted: VoterContacts[]; skipped: SkippedRow[] } => {
  const accepted: VoterContacts[] = [];
  const skipped: SkippedRow[] = [];
  const list = createListCheck(listed);

  rows.forEach(({ row, ...typed }) => {
    const email = typed.email.trim().toLowerCase();
    const voter: VoterContacts = {
      name: typed.name.trim() || null,
      phone: toInternationalNumber(typed.phone),
      email: isEmail(email) ? email : null,
    };
    const reason =
      findMistake(typed, voter, allowNameOnly) ?? list.findRepeat(voter);
    if (reason) skipped.push({ row, reason });
    else {
      accepted.push(voter);
      list.remember(voter);
    }
  });
  return { accepted, skipped };
};
