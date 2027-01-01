import type {
  AppSentChannel,
  KeyChannel,
  KeyGroup,
  KeyVoter,
} from "features/election-manager-dashboard/types/keyVoter.type";

export const KEY_VOTERS_URL = "/api/v1/election/key-voters";

export const KEY_CHANNEL_NAMES: Record<KeyChannel, string> = {
  email: "Email",
  sms: "SMS",
  whatsapp: "WhatsApp",
  file: "File download",
};

/** Finds the voters in a group, except those who are already being sent a key. */
export const getGroup = (voters: KeyVoter[], group: KeyGroup) =>
  voters.filter(
    ({ status }) =>
      status !== "queued" && (group === "all" || status === group),
  );

/** Counts the messages that sending keys takes, the same way as the server does. */
export const countMessages = (
  voters: KeyVoter[],
  channels: AppSentChannel[],
  onlyTextWithoutEmail: boolean,
) => {
  const counts = { emails: 0, texts: 0, unreachable: 0 };
  voters.forEach(({ reachableBy }) => {
    const usable = reachableBy.filter((channel) => channels.includes(channel));
    const isEmailed = usable.includes("email");
    if (isEmailed) counts.emails += 1;
    if (usable.includes("sms") && !(isEmailed && onlyTextWithoutEmail)) {
      counts.texts += 1;
    }
    if (usable.length === 0) counts.unreachable += 1;
  });
  return counts;
};

/** Names a voter by what is known about them. */
export const nameVoter = ({
  name,
  phone,
  email,
}: Pick<KeyVoter, "name" | "phone" | "email">) =>
  name ?? phone ?? email ?? "this voter";

/** Tells if a voter's name, email or phone number has the given text in it. */
export const matchesSearch = (
  { name, email, phone }: KeyVoter,
  search: string,
) => {
  const text = search.trim().toLowerCase();
  // Numbers are listed with a country code, but people search for them without one.
  const digits = text.replace(/[\s-]/g, "").replace(/^0/, "");
  const isNumber = /^\+?\d+$/.test(digits);
  return (
    [name, email].some((value) => value?.toLowerCase().includes(text)) ||
    (isNumber && Boolean(phone?.includes(digits)))
  );
};

/** Returns the link that opens WhatsApp with a message for a voter filled in. */
export const buildWhatsAppLink = (phone: string, message: string) =>
  `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
