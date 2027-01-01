import sendEmail from "../../helpers/sendEmail";
import sendSignupCode from "../../helpers/sendSignupCode";

jest.mock("../../helpers/sendEmail");

describe("sendSignupCode", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should call sendEmail with correct parameters", async () => {
    await sendSignupCode({ toEmail: "user@example.com", otpCode: "987654" });

    expect(sendEmail).toHaveBeenCalledWith({
      toEmail: "user@example.com",
      subject: "Your One-Time Password (OTP)",
      htmlContent:
        "<p>Your OTP is <strong>987654</strong>. It will expire in 10 minutes.</p>",
    });
  });

  it("should propagate error if sendEmail throws", async () => {
    (sendEmail as jest.Mock).mockRejectedValueOnce(
      new Error("Email send failed"),
    );

    await expect(
      sendSignupCode({ toEmail: "fail@example.com", otpCode: "111111" }),
    ).rejects.toThrow("Email send failed");
  });

  it("should throw if the email could not be sent", async () => {
    jest.mocked(sendEmail).mockResolvedValueOnce(null);

    await expect(
      sendSignupCode({ toEmail: "fail@example.com", otpCode: "111111" }),
    ).rejects.toMatchObject({
      statusCode: 502,
      message: "The code could not be sent. Try again",
    });
  });
});
