import escape from "validator/lib/escape";

import emailTemplateBuilder from "./emailTemplateBuilder";
import { formatKey } from "./voterCodes";

export interface VoterMessageDetails {
  electionName: string;
  /** The election's own address, e.g. "https://vote.example.com/Ab3dE6gH". */
  shortLink: string;
  voterCode: string;
  key: string;
}

/** The most characters that one SMS can have. Longer messages cost more than one credit. */
export const SMS_LENGTH = 160;

/**
 * Returns the link that fills in a voter's codes. They come after "#", which browsers never send to
 * servers, so the codes don't end up in logs.
 */
export const buildPersonalLink = ({
  shortLink,
  voterCode,
  key,
}: Omit<VoterMessageDetails, "electionName">): string =>
  `${shortLink.replace(/\/+$/, "")}/vote#${voterCode}-${key}`;

/** Leaves only characters that don't make an SMS longer, e.g. "Élection" becomes "Election". */
const toPlainText = (text: string): string =>
  text
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9 .,'&()/-]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Writes the text for an SMS. The election's name is cut short if it doesn't all fit. */
export const buildSmsText = (details: VoterMessageDetails): string => {
  const codes =
    `: vote at ${buildPersonalLink(details)} or use Voter ID ` +
    `${details.voterCode}, Key ${formatKey(details.key)}. Do not share this.`;
  const name = toPlainText(details.electionName) || "Election";
  return `${name.slice(0, Math.max(SMS_LENGTH - codes.length, 0)).trim()}${codes}`;
};

/** Writes the text for a WhatsApp message, or for one that a manager sends in their own way. */
export const buildShareText = (details: VoterMessageDetails): string =>
  [
    `You can vote in ${details.electionName}.`,
    `Open your personal link: ${buildPersonalLink(details)}`,
    `Or enter these on the voting page:\nVoter ID: ${details.voterCode}\n` +
      `Key: ${formatKey(details.key)}`,
    "Do not share this message. Anyone who has it can vote as you.",
  ].join("\n\n");

/** Writes the email with a voter's codes. */
export const buildVoterEmail = (
  details: VoterMessageDetails & { voterName: string | null },
): { subject: string; htmlContent: string } => {
  // Managers choose these names, so they must not be able to add HTML with them.
  const electionName = escape(details.electionName);
  const greeting = details.voterName
    ? `Hello ${escape(details.voterName)}. `
    : "";
  return {
    subject: `Vote in ${details.electionName}`,
    htmlContent: emailTemplateBuilder({
      heading: `Vote in ${electionName}`,
      content: [
        {
          message: `${greeting}You can vote without an account. Use the button below:`,
          linkDetails: {
            url: buildPersonalLink(details),
            btnValue: "Vote",
            isMainBtn: true,
          },
        },
        {
          message:
            "If the button doesn't work, open " +
            `${escape(details.shortLink)}/vote and enter:<br />` +
            `Voter ID: <strong>${details.voterCode}</strong><br />` +
            `Key: <strong>${formatKey(details.key)}</strong>`,
        },
      ],
      footNote:
        "Do not forward this email. Anyone who has these codes can vote as you.",
    }),
  };
};

/** Shows managers what voters receive, with made-up codes instead of a voter's own. */
export const buildMessagePreview = (
  electionName: string,
  shortLink: string,
): { sms: string; emailSubject: string } => {
  const sample = {
    electionName,
    shortLink,
    voterCode: "12345678",
    key: "ABCD2345",
  };
  return {
    sms: buildSmsText(sample),
    emailSubject: buildVoterEmail({ ...sample, voterName: null }).subject,
  };
};
