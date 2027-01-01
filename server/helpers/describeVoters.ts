import { KEY_CHANNEL_NAMES, type KeyChannel } from "../config/keyChannels";
import type { KeyVoterAttributes } from "../models/keyVoter";

type DescribedVoter = Pick<KeyVoterAttributes, "name" | "phone" | "email">;

/** Names a voter with their contacts, e.g. "Ada Obi (+2348031234567, ada@example.com)". */
export const describeVoter = ({
  name,
  phone,
  email,
}: DescribedVoter): string => {
  const contacts = [phone, email].filter(Boolean).join(", ");
  if (!name) return contacts;
  return contacts ? `${name} (${contacts})` : name;
};

/** Names one voter, or says how many there are. */
export const describeVoters = (voters: DescribedVoter[]): string =>
  voters.length === 1 ? describeVoter(voters[0]) : `${voters.length} voters`;

/** Lists ways to give out keys, e.g. "Email, SMS and WhatsApp". */
export const describeChannels = (channels: readonly KeyChannel[]): string => {
  const names = channels.map((channel) => KEY_CHANNEL_NAMES[channel]);
  if (names.length < 2) return names[0] ?? "none";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
};
