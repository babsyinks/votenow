import apiInstance from "../config/brevo";
import logger from "../utils/logger";

export interface SendEmailParams {
  toEmail: string;
  subject: string;
  htmlContent: string;
}

/**
 * Sends an email. Resolves to the message's id, which delivery reports use too, or to null if it
 * could not be sent.
 */
async function sendEmail({
  toEmail,
  subject,
  htmlContent,
}: SendEmailParams): Promise<string | null> {
  const emailConf = {
    to: [{ email: toEmail }],
    sender: {
      name: "VoteNow Voting App",
      email: process.env.BREVO_VERIFIED_SENDER_EMAIL as string,
    },
    subject,
    htmlContent,
  };

  try {
    const response = await apiInstance.sendTransacEmail(emailConf);
    logger.info(`Email sent to ${toEmail}`, response);
    return response?.messageId ?? "";
  } catch (error) {
    logger.error(`Error sending email to ${toEmail}`, error);
    return null;
  }
}

export default sendEmail;
