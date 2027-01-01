import { siteUrl } from "util/siteUrl";

/**
 * Lets search engines read every page. Private pages have a "noindex" tag instead of a rule here,
 * because search engines only see that tag on pages they may read.
 */
export const loader = (): Response => {
  const sitemap = siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : "";
  return new Response(`User-agent: *\nDisallow:\n${sitemap}`, {
    headers: { "Content-Type": "text/plain" },
  });
};
