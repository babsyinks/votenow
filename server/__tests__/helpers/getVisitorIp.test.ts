import express from "express";
import request from "supertest";

import { getVisitorIp } from "../../helpers/getVisitorIp";

const app = express();
app.set("trust proxy", 1);
app.get("/", (req, res) => {
  res.send(getVisitorIp(req));
});

const getIp = async (headers: Record<string, string>) => {
  const req = request(app).get("/").set("X-Forwarded-For", "198.51.100.1");
  const { text } = await req.set(headers);
  return text;
};

describe("getVisitorIp", () => {
  beforeEach(() => {
    process.env.PROXY_SECRET = "worker-secret";
  });

  afterEach(() => {
    delete process.env.PROXY_SECRET;
  });

  it("uses the address from the Worker if the secret is right", async () => {
    const ip = await getIp({
      "X-Visitor-IP": "203.0.113.7",
      "X-Proxy-Secret": "worker-secret",
    });
    expect(ip).toBe("203.0.113.7");
  });

  it.each([
    ["wrong", { "X-Proxy-Secret": "guess" }],
    ["missing", {}],
  ])(
    "ignores the address if the secret is %s",
    async (_, headers: Record<string, string>) => {
      const ip = await getIp({ "X-Visitor-IP": "203.0.113.7", ...headers });
      expect(ip).toBe("198.51.100.1");
    },
  );

  it("ignores the address if the server has no secret", async () => {
    delete process.env.PROXY_SECRET;
    const ip = await getIp({
      "X-Visitor-IP": "203.0.113.7",
      "X-Proxy-Secret": "",
    });
    expect(ip).toBe("198.51.100.1");
  });

  it("uses the address of the connection if the Worker sent none", async () => {
    const ip = await getIp({ "X-Proxy-Secret": "worker-secret" });
    expect(ip).toBe("198.51.100.1");
  });
});
