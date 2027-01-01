import { getKeyStatus, type KeyStatus } from "./keyStatus";
import { isNigerianNumber } from "./phoneNumber";
import type { AppSentChannel } from "../config/keyChannels";
import type { KeyVoter } from "../models/keyVoter";

/** What managers may know about a voter. It has no codes, and nothing that their votes show. */
export interface KeyVoterSummary {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  status: KeyStatus;
  keyIssuedAt: Date | null;
  /** The ways the app can send them a message. */
  reachableBy: AppSentChannel[];
}

/** Lists the ways the app can send a voter a message. Texts only go to Nigerian numbers. */
export const getReachableBy = ({
  email,
  phone,
}: Pick<KeyVoter, "email" | "phone">): AppSentChannel[] => [
  ...(email ? (["email"] as const) : []),
  ...(phone && isNigerianNumber(phone) ? (["sms"] as const) : []),
];

export const toKeyVoterSummary = (voter: KeyVoter): KeyVoterSummary => ({
  id: voter.key_voter_id,
  name: voter.name,
  phone: voter.phone,
  email: voter.email,
  status: getKeyStatus(voter),
  keyIssuedAt: voter.key_issued_at,
  reachableBy: getReachableBy(voter),
});
