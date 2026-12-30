import express from "express";
import request from "supertest";

import sendPasswordResetLink from "../../helpers/sendPasswordResetLink";
import { errorHandler } from "../../middleware/errorHandler";
import { Code, User, sequelize } from "../../models";
import authRoutes from "../../routes/authRoutes";

jest.mock("../../helpers/sendPasswordResetLink", () => jest.fn());
jest.mock("../../helpers/sendPasswordResetSuccessNotification", () =>
  jest.fn(),
);

const STRONG_PASSWORD = "Str0ng!Passw0rd";

describe("password reset codes", () => {
  const app = express();
  app.use("/auth", authRoutes);
  app.use(errorHandler);

  const createUser = (username: string) =>
    User.create({
      username,
      email: `${username}@example.com`,
      password: "secret",
      firstname: username,
      lastname: "Obi",
    });

  /** Requests a password reset link and returns the code in it. */
  const requestCode = async ({ email }: User) => {
    await request(app).post("/auth/forgot-password").send({ email });
    return jest.mocked(sendPasswordResetLink).mock.lastCall![0].resetCode;
  };

  const resetPassword = (resetCode: string, password = STRONG_PASSWORD) =>
    request(app).post("/auth/reset-password").send({ resetCode, password });

  const countCodes = ({ email }: User) => Code.count({ where: { email } });

  beforeEach(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it("are all deleted once the password is reset, but not those of others", async () => {
    const ada = await createUser("ada");
    const obi = await createUser("obi");
    await requestCode(obi);
    const unused = await requestCode(ada);
    const used = await requestCode(ada);
    expect(await countCodes(ada)).toBe(2);

    expect((await resetPassword(used)).status).toBe(200);
    expect(await countCodes(ada)).toBe(0);
    expect(await countCodes(obi)).toBe(1);
    expect((await resetPassword(unused)).status).toBe(400);
  });

  it("are kept when the new password is refused, so that the link still works", async () => {
    const ada = await createUser("ada");
    const code = await requestCode(ada);

    expect((await resetPassword(code, "weak")).status).toBe(400);
    expect(await countCodes(ada)).toBe(1);
  });
});
