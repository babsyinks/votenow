import logger from "../utils/logger";

/**
 * Sends texts through BulkSMSNigeria. This is the only file that knows about the provider, so
 * another one can be used by changing just this file. See https://www.bulksmsnigeria.com/api.
 */

/** How long to wait between two texts, in milliseconds. The provider allows 100 a minute. */
export const SMS_INTERVAL = 600;

const TIMEOUT = 20 * 1000;
// The route for transactional messages. It also reaches numbers on Do Not Disturb.
const GATEWAY = "corporate";
const DEFAULT_BASE_URL = "https://www.bulksmsnigeria.com/api/v2";
const DELIVERED_STATUSES = ["delivrd", "delivered", "success"];

export interface SmsResult {
  /** Delivery reports use this id too. It is null if the text could not be sent. */
  messageId: string | null;
  /** Whether the provider may have charged for it. */
  isCharged: boolean;
}

interface ProviderResponse {
  message?: string;
  error?: { message?: string };
  data?: { message_id?: string; id?: string; page_count?: number };
  route_notice?: string;
}

/** Whether the provider's settings are filled in. */
export const isSmsAvailable = (): boolean =>
  Boolean(
    process.env.BULKSMSNIGERIA_API_TOKEN &&
    process.env.BULKSMSNIGERIA_SENDER_ID,
  );

/** Returns where the provider should send delivery reports. It can only reach a public address. */
const getReportUrl = (): string | undefined => {
  const { CLIENT_URL, MESSAGE_REPORT_SECRET } = process.env;
  if (!CLIENT_URL?.startsWith("https://") || !MESSAGE_REPORT_SECRET) {
    return undefined;
  }
  const secret = encodeURIComponent(MESSAGE_REPORT_SECRET);
  return `${CLIENT_URL}/api/v1/message-reports/sms?secret=${secret}`;
};

/** Sends one text. Never logs what it says, because it has someone's key in it. */
export const sendSms = async (to: string, text: string): Promise<SmsResult> => {
  const baseUrl = process.env.BULKSMSNIGERIA_BASE_URL || DEFAULT_BASE_URL;
  try {
    const response = await fetch(`${baseUrl}/sms`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${process.env.BULKSMSNIGERIA_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.BULKSMSNIGERIA_SENDER_ID,
        to: to.replace("+", ""),
        body: text,
        gateway: GATEWAY,
        callback_url: getReportUrl(),
      }),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const answer = (await response
      .json()
      .catch(() => ({}))) as ProviderResponse;
    if (!response.ok) {
      const reason = answer.error?.message ?? answer.message ?? "";
      logger.error(`SMS to ${to} was refused: ${response.status} ${reason}`);
      // After an error of its own, the provider may still have sent it.
      return { messageId: null, isCharged: response.status >= 500 };
    }

    const { message_id, id, page_count = 1 } = answer.data ?? {};
    if (page_count > 1) {
      logger.warn(`SMS to ${to} was charged as ${page_count} messages`);
    }
    if (answer.route_notice)
      logger.warn(`SMS to ${to}: ${answer.route_notice}`);
    return { messageId: message_id ?? id ?? "", isCharged: true };
  } catch (error) {
    // There was no answer in time, so it is unknown whether the text was sent.
    logger.error(`SMS to ${to} got no answer`, error);
    return { messageId: null, isCharged: true };
  }
};

/** Reads a delivery report. Returns null if it isn't one. */
export const readSmsReport = (
  body: unknown,
): { messageId: string; isDelivered: boolean } | null => {
  const { message_id: messageId, delivery_status: status } = (body ??
    {}) as Record<string, unknown>;
  if (typeof messageId !== "string" || typeof status !== "string") return null;
  return {
    messageId,
    isDelivered: DELIVERED_STATUSES.includes(status.toLowerCase()),
  };
};
