import bcrypt from "bcryptjs";
import express from "express";
import request from "supertest";

import sendSignupCode from "../../helpers/sendSignupCode";
import { errorHandler } from "../../middleware/errorHandler";
import { Code, sequelize } from "../../models";
import authRoutes from "../../routes/authRoutes";
import { getHashedDigitCode } from "../../utils/randomCodeGenerator";

jest.mock("../../helpers/sendSignupCode", () => jest.fn());
jest.mock("../../utils/randomCodeGenerator", () => ({
  ...jest.requireActual("../../utils/randomCodeGenerator"),
  getHashedDigitCode: jest.fn(),
}));

const EMAIL = "ada@example.com";
const OTHER_EMAIL = "obi@example.com";

describe("requesting another sign up code", () => {
  const app = express();
  app.use("/auth", authRoutes);
  app.use(errorHandler);

  /** Requests a sign up code and returns the one that was sent. */
  const requestCode = async (email: string) => {
    await request(app)
      .post("/auth/request-signup-code")
      .send({ email })
      .expect(200);
    return jest.mocked(sendSignupCode).mock.lastCall![0].otpCode;
  };

  const verifyCode = (email: string, code: string) =>
    request(app).post("/auth/verify-signup-code").send({ email, code });

  beforeEach(async () => {
    // The usual hash is slow on purpose, which could make these tests time out.
    jest
      .mocked(getHashedDigitCode)
      .mockImplementation((code) => bcrypt.hash(code!, 4));
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it("deletes the codes sent before, so that only the new one works", async () => {
    const first = await requestCode(EMAIL);
    const second = await requestCode(EMAIL);
    expect(await Code.count({ where: { email: EMAIL } })).toBe(1);

    expect((await verifyCode(EMAIL, first)).status).toBe(403);
    expect((await verifyCode(EMAIL, second)).status).toBe(200);
    expect(await Code.count({ where: { email: EMAIL } })).toBe(0);
    expect((await verifyCode(EMAIL, first)).status).toBe(403);
  });

  it("keeps the codes of other emails and the password reset codes", async () => {
    await Code.create({
      email: EMAIL,
      codeHash: "hashed",
      type: "password_reset",
      expiresAt: new Date(Date.now() + 60000),
    });
    const otherCode = await requestCode(OTHER_EMAIL);
    await requestCode(EMAIL);

    expect(
      await Code.count({ where: { email: EMAIL, type: "password_reset" } }),
    ).toBe(1);
    expect((await verifyCode(OTHER_EMAIL, otherCode)).status).toBe(200);
  });

  it("stops sending codes to an email that got five of them", async () => {
    const email = "bola@example.com";
    for (let i = 0; i < 5; i++) await requestCode(email);
    jest.mocked(sendSignupCode).mockClear();

    const res = await request(app)
      .post("/auth/request-signup-code")
      .send({ email });
    expect(res.status).toBe(429);
    expect(res.body.error.message).toContain("Too many codes");
    expect(sendSignupCode).not.toHaveBeenCalled();
    expect(await Code.count({ where: { email } })).toBe(1);
  });
});
