import express, { type Request, type Response } from "express";
import request from "supertest";

import {
  limitResetLinks,
  limitSignupCodes,
} from "../../middleware/limitEmailRequests";

const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.post("/codes", limitSignupCodes, (req: Request, res: Response) => {
  res.sendStatus(req.body.isRefused ? 403 : 200);
});
app.post("/links", limitResetLinks, (_req: Request, res: Response) => {
  res.sendStatus(200);
});

let nextNetwork = 0;
let nextEmail = 0;
const newNetwork = () => `10.0.0.${++nextNetwork}`;
const newEmail = () => `user${++nextEmail}@example.com`;

const requestCode = async (
  email: string,
  { network = newNetwork(), isRefused = false } = {},
) => {
  const { status } = await request(app)
    .post("/codes")
    .set("X-Forwarded-For", network)
    .send({ email, isRefused });
  return status;
};

describe("limitSignupCodes", () => {
  it("allows five codes for an email, whatever network they are requested from", async () => {
    const email = newEmail();
    for (let i = 0; i < 5; i++) expect(await requestCode(email)).toBe(200);

    expect(await requestCode(email)).toBe(429);
    expect(await requestCode(` ${email.toUpperCase()} `)).toBe(429);
    expect(await requestCode(newEmail())).toBe(200);
  });

  it("doesn't count refused requests for an email", async () => {
    const email = newEmail();
    for (let i = 0; i < 6; i++) {
      expect(await requestCode(email, { isRefused: true })).toBe(403);
    }
    expect(await requestCode(email)).toBe(200);
  });

  it("allows a hundred requests from a network, refused ones included", async () => {
    const network = newNetwork();
    for (let i = 0; i < 100; i++) {
      await requestCode(newEmail(), { network, isRefused: i % 2 === 0 });
    }

    expect(await requestCode(newEmail(), { network })).toBe(429);
    expect(await requestCode(newEmail())).toBe(200);
  });
});

describe("limitResetLinks", () => {
  const requestLink = (email: string) =>
    request(app)
      .post("/links")
      .set("X-Forwarded-For", newNetwork())
      .send({ email });

  it("allows five reset links for an email, without counting its sign up codes", async () => {
    const email = newEmail();
    for (let i = 0; i < 5; i++) await requestCode(email);
    for (let i = 0; i < 5; i++) {
      expect((await requestLink(email)).status).toBe(200);
    }

    const { status, body } = await requestLink(email);
    expect(status).toBe(429);
    expect(body.error.message).toBe(
      "Too many reset links were requested. Wait 15 minutes, then try again",
    );
    expect((await requestLink(newEmail())).status).toBe(200);
  });
});
