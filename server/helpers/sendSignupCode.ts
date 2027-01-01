import sendEmail from "./sendEmail";
import generateCustomError from "../utils/generateCustomError";

interface SendSignupCodeParams {
  toEmail: string;
  otpCode: string;
}

/** Emails a sign up code. Throws if it could not be sent, so that the user can ask for another. */
async function sendSignupCode({
  toEmail,
  otpCode,
}: SendSignupCodeParams): Promise<void> {
  const messageId = await sendEmail({
    toEmail,
    subject: "Your One-Time Password (OTP)",
    htmlContent: `<p>Your OTP is <strong>${otpCode}</strong>. It will expire in 10 minutes.</p>`,
  });
  if (messageId === null) {
    generateCustomError("The code could not be sent. Try again", 502);
  }
}

export default sendSignupCode;
