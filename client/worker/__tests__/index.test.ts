// @vitest-environment node
import { vi } from "vitest";

import worker from "../index";

const SITE = "https://vote.example.com";
const API_ORIGIN = "https://api.example.net";
const PROXY_SECRET = "worker-secret";

const getAsset = vi.fn(async (_request: URL | Request) => new Response("app"));
const askServer = vi.fn(
  async (_request: Request, _init: RequestInit) => new Response("api"),
);

const visit = (path: string, init?: RequestInit, env = {}) =>
  worker.fetch(new Request(`${SITE}${path}`, init), {
    ASSETS: { fetch: getAsset },
    API_ORIGIN,
    PROXY_SECRET,
    ...env,
  });

/** The headers that the server got with the last request. */
const getSentHeaders = () => askServer.mock.lastCall?.[1].headers as Headers;

describe("Cloudflare Worker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", askServer);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("passes API requests on to the server", async () => {
    const response = await visit("/api/v1/auth/signin?next=1", {
      method: "POST",
      headers: { Cookie: "access_token=abc" },
      body: "{}",
    });

    expect(await response.text()).toBe("api");
    const [request] = askServer.mock.lastCall!;
    expect(request.url).toBe(`${API_ORIGIN}/api/v1/auth/signin?next=1`);
    expect(request.method).toBe("POST");
    expect(await request.text()).toBe("{}");
    expect(getSentHeaders().get("Cookie")).toBe("access_token=abc");
    expect(getAsset).not.toHaveBeenCalled();
  });

  it("leaves redirects from the server to the browser", async () => {
    await visit("/api/v1/oauth/google");
    expect(askServer.mock.lastCall?.[1].redirect).toBe("manual");
  });

  it("tells the server the visitor's address, whatever the visitor claims", async () => {
    await visit("/api/v1/election", {
      headers: {
        "CF-Connecting-IP": "203.0.113.7",
        "X-Visitor-IP": "198.51.100.1",
        "X-Proxy-Secret": "guess",
      },
    });
    expect(getSentHeaders().get("X-Visitor-IP")).toBe("203.0.113.7");
    expect(getSentHeaders().get("X-Proxy-Secret")).toBe(PROXY_SECRET);
  });

  it("removes a visitor's claims even without a secret of its own", async () => {
    const headers = { "X-Visitor-IP": "198.51.100.1", "X-Proxy-Secret": "a" };
    await visit("/api/v1/election", { headers }, { PROXY_SECRET: undefined });
    expect(getSentHeaders().has("X-Visitor-IP")).toBe(false);
    expect(getSentHeaders().has("X-Proxy-Secret")).toBe(false);
  });

  it("says that a missing script doesn't exist instead of sending a page", async () => {
    const response = await visit("/assets/old-build.js");
    expect(response.status).toBe(404);
    expect(getAsset).not.toHaveBeenCalled();
  });

  it.each(["/signin", "/abc12345/vote", "/api", "/some/unknown/path"])(
    "starts the app at %s",
    async (path) => {
      const response = await visit(path);
      expect(await response.text()).toBe("app");
      expect(String(getAsset.mock.lastCall?.[0])).toBe(
        `${SITE}/__spa-fallback`,
      );
      expect(askServer).not.toHaveBeenCalled();
    },
  );
});
