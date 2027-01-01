import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import { errorHandler } from "../../middleware/errorHandler";
import { User, sequelize } from "../../models";
import organizationRoutes from "../../routes/organizationRoutes";
import refreshTokenRoute from "../../routes/refreshTokenRoute";
import { generateRefreshToken } from "../../utils/tokenGenerators";

/** Uses real tokens, so it fails if the refresh flow and the auth middleware disagree on them. */
describe("session refresh", () => {
  const app = express();
  app.use(cookieParser());
  app.use("/token", refreshTokenRoute);
  app.use("/organization", organizationRoutes);
  app.use(errorHandler);

  const { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } = process.env;
  let user: User;

  beforeAll(async () => {
    process.env.ACCESS_TOKEN_SECRET = "access-secret";
    process.env.REFRESH_TOKEN_SECRET = "refresh-secret";
    await sequelize.sync({ force: true });
    user = await User.create({
      username: "ada",
      email: "ada@example.com",
      password: "secret",
      firstname: "Ada",
      lastname: "Obi",
      plan: "admin",
    });
  });

  afterAll(async () => {
    Object.assign(process.env, { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET });
    await sequelize.close();
  });

  it("issues an access token that still identifies the user", async () => {
    const refreshed = await request(app)
      .post("/token/refresh")
      .set("Cookie", `refresh_token=${generateRefreshToken(user)}`);
    const [accessCookie] = refreshed.get("Set-Cookie") ?? [];

    const res = await request(app)
      .get("/organization")
      .set("Cookie", accessCookie);

    expect(refreshed.status).toBe(200);
    expect(res.status).toBe(200);
  });

  it.each([
    ["authentication", "get", "/organization"],
    ["authorization", "get", "/organization/search"],
    ["paid-plan", "post", "/organization"],
  ] as const)(
    "answers 401 on %s routes once the access cookie is gone, so the client refreshes",
    async (_check, method, path) => {
      const res = await request(app)[method](path);

      expect(res.status).toBe(401);
    },
  );
});
