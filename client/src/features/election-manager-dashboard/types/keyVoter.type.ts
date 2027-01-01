/** A way for voters to get their Voter ID and Key. Managers see the codes with the last two. */
export type KeyChannel = "email" | "sms" | "whatsapp" | "file";

/** The ways in which the app itself sends keys. */
export type AppSentChannel = Extract<KeyChannel, "email" | "sms">;

/** How far a voter's key got. "handedOver" keys were given to a manager to pass on. */
export type KeyStatus =
  "unsent" | "queued" | "sent" | "delivered" | "failed" | "handedOver";

/** Voters who can be given a key together. */
export type KeyGroup = "unsent" | "failed" | "all";

/** Someone who votes with a Voter ID and Key. The codes themselves are never listed. */
export interface KeyVoter {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  status: KeyStatus;
  keyIssuedAt: string | null;
  /** The ways the app can send them a message. */
  reachableBy: AppSentChannel[];
}

export interface KeyVoterList {
  voters: KeyVoter[];
  /** The ways to give out keys that are turned on for this election. */
  keyChannels: KeyChannel[];
  smsCredits: number;
  /** Whether VoteNow has set up sending texts. */
  isSmsAvailable: boolean;
  /** What voters receive, with made-up codes. */
  preview: { sms: string; emailSubject: string };
}

/** A row of an imported file that was left out. */
export interface SkippedRow {
  row: number;
  reason: string;
}

/** A voter's codes, for a manager to pass on. */
export interface HandedOverKey {
  name: string | null;
  phone: string | null;
  email: string | null;
  voterId: string;
  key: string;
  link: string;
  message: string;
}

/** Something a manager or admin did to an election's voters or keys. */
export interface KeyEvent {
  id: string;
  who: string;
  description: string;
  date: string;
}
