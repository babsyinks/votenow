// @vitest-environment node
import { loader as getRobots } from "routes/robots";
import { loader as getSitemap } from "routes/sitemap";
import { vi } from "vitest";

const site = vi.hoisted(() => ({ url: "" }));
vi.mock("util/siteUrl", () => ({
  get siteUrl() {
    return site.url;
  },
}));

describe("files for search engines", () => {
  beforeEach(() => {
    site.url = "https://vote.example.com";
  });

  it("lists the full address of every public page in the sitemap", async () => {
    const response = getSitemap();
    const sitemap = await response.text();
    const addresses = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)];
    expect(response.headers.get("Content-Type")).toBe("application/xml");
    expect(addresses.map(([, address]) => address)).toEqual([
      "https://vote.example.com/",
      "https://vote.example.com/help",
    ]);
  });

  it("points to the sitemap from robots.txt", async () => {
    expect(await getRobots().text()).toBe(
      "User-agent: *\nDisallow:\n\nSitemap: https://vote.example.com/sitemap.xml\n",
    );
  });

  it("lists no addresses if the site's address isn't known", async () => {
    site.url = "";
    expect(await getSitemap().text()).not.toContain("<loc>");
    expect(await getRobots().text()).toBe("User-agent: *\nDisallow:\n");
  });
});
