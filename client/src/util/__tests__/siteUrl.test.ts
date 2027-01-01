import { vi } from "vitest";

const getSiteUrl = async (value: string | undefined) => {
  vi.resetModules();
  vi.stubEnv("VITE_SITE_URL", value);
  return (await import("util/siteUrl")).siteUrl;
};

describe("siteUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("removes slashes at the end", async () => {
    expect(await getSiteUrl("https://vote.example.com/")).toBe(
      "https://vote.example.com",
    );
  });

  it("is empty if the build wasn't given one", async () => {
    expect(await getSiteUrl(undefined)).toBe("");
  });
});
