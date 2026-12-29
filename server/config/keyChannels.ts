/** The ways to give voters their Voter ID and Key. */
export const KEY_CHANNELS = ["email", "sms", "whatsapp", "file"] as const;

export type KeyChannel = (typeof KEY_CHANNELS)[number];

/** The app sends these itself, so managers don't see anyone's Voter ID or Key. */
export const APP_SENT_CHANNELS = ["email", "sms"] as const;

export type AppSentChannel = (typeof APP_SENT_CHANNELS)[number];

/** What new elections start with. Only admins can turn on the ways that show managers the codes. */
export const DEFAULT_KEY_CHANNELS: KeyChannel[] = [...APP_SENT_CHANNELS];

/** How each way is named in messages and in an election's history. */
export const KEY_CHANNEL_NAMES: Record<KeyChannel, string> = {
  email: "Email",
  sms: "SMS",
  whatsapp: "WhatsApp",
  file: "File download",
};
