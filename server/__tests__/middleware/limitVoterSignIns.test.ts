import express from "express";
import request from "supertest";

import { limitVoterSignIns } from "../../middleware/limitVoterSignIns";

const app = express();
app.use(express.json(), limitVoterSignIns);
app.post("/", (_req, res) => {
  res.sendStatus(401);
});

let voter = 0;
/** Tries a wrong key, each time for another voter, so that only the network's limit counts. */
const guess = async (visitorIp: string) => {
  const { status } = await request(app)
    .post("/")
    .set({ "X-Visitor-IP": visitorIp, "X-Proxy-Secret": "worker-secret" })
    .send({ electionId: "e1", voterId: String(voter++) });
  return status;
};

describe("limitVoterSignIns behind the Cloudflare Worker", () => {
  beforeAll(() => {
    process.env.PROXY_SECRET = "worker-secret";
  });

  afterAll(() => {
    delete process.env.PROXY_SECRET;
  });

  it("counts wrong tries for each visitor's network, not for Cloudflare's", async () => {
    for (let i = 0; i < 100; i++) await guess("203.0.113.7");

    expect(await guess("203.0.113.7")).toBe(429);
    expect(await guess("198.51.100.9")).toBe(401);
  });
});
