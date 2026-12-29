import type { KeyVoterAttributes } from "../models/keyVoter";

/**
 * How far a voter's key got. "handedOver" keys were given to a manager to pass on, in a file or a
 * WhatsApp message.
 */
export type KeyStatus =
  "unsent" | "queued" | "sent" | "delivered" | "failed" | "handedOver";

/** The voters who can be given a key together. */
export const KEY_GROUPS = ["unsent", "failed", "all"] as const;

export type KeyGroup = (typeof KEY_GROUPS)[number];

/** Sums up a voter's email and SMS. One that arrived makes up for another that didn't. */
export const getKeyStatus = ({
  key_issued_at,
  email_status,
  sms_status,
}: Pick<
  KeyVoterAttributes,
  "key_issued_at" | "email_status" | "sms_status"
>): KeyStatus => {
  const statuses = [email_status, sms_status];
  const best = (["queued", "delivered", "sent", "failed"] as const).find(
    (status) => statuses.includes(status),
  );
  return best ?? (key_issued_at ? "handedOver" : "unsent");
};

export const isInGroup = (
  voter: Parameters<typeof getKeyStatus>[0],
  group: KeyGroup,
): boolean => group === "all" || getKeyStatus(voter) === group;
