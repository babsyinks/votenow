import { publicPages } from "util/publicPages";
import { siteUrl } from "util/siteUrl";

/** Lists the public pages for search engines. Addresses in a sitemap have to be complete. */
export const loader = (): Response => {
  const urls = siteUrl
    ? publicPages.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>\n`)
    : [];
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      `${urls.join("")}</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
