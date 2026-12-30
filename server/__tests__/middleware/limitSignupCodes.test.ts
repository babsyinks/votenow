import express from "express";
import request from "supertest";

import { limitSignupCodes } from "../../middleware/limitSignupCodes";

const app = express();
app.set("trust proxy", 1);
app.use(express.json(), limitSignupCodes);
app.post("/", (req, res) => {
  res.sendStatus(req.body.isRefused ? 403 : 200);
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
    .post("/")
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
