import { getPageMeta, getPrivatePageMeta } from "util/pageMeta";

import { vi } from "vitest";

const site = vi.hoisted(() => ({ url: "" }));
vi.mock("util/siteUrl", () => ({
  get siteUrl() {
    return site.url;
  },
}));

const help = { title: "Help", description: "Get help.", path: "/help" };
const noindex = { name: "robots", content: "noindex" };

describe("page meta", () => {
  beforeEach(() => {
    site.url = "https://vote.example.com";
  });

  it("describes a public page to search engines and link previews", () => {
    const tags = getPageMeta(help);
    expect(tags).toEqual(
      expect.arrayContaining([
        { title: "Help" },
        { name: "description", content: "Get help." },
        { property: "og:title", content: "Help" },
        { property: "og:description", content: "Get help." },
        { property: "og:url", content: "https://vote.example.com/help" },
        {
          tagName: "link",
          rel: "canonical",
          href: "https://vote.example.com/help",
        },
        {
          property: "og:image",
          content: "https://vote.example.com/images/share-preview.png",
        },
      ]),
    );
    expect(tags).not.toContainEqual(noindex);
  });

  it("leaves out tags that need the site's address if it isn't known", () => {
    site.url = "";
    const tags = JSON.stringify(getPageMeta(help));
    expect(tags).toContain("og:title");
    expect(tags).not.toMatch(/canonical|og:url|og:image/);
  });

  it("keeps private pages out of search engines, but not out of previews", () => {
    const tags = getPrivatePageMeta();
    expect(tags).toContainEqual(noindex);
    expect(JSON.stringify(tags)).toContain("og:image");
    expect(JSON.stringify(tags)).not.toContain("canonical");
  });
});
