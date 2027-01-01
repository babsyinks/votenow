import type { Config } from "@react-router/dev/config";

import { publicPages } from "./src/util/publicPages";

export default {
  appDirectory: "src",
  buildDirectory: "dist",
  // Everything is static: public pages are built as HTML, the rest runs in the browser
  ssr: false,
  prerender: [...publicPages, "/sitemap.xml", "/robots.txt"],

  // How React Router 8 works by default, turned on early to make that upgrade smaller
  future: {
    v8_middleware: true,
    v8_passThroughRequests: true,
    v8_splitRouteModules: true,
    v8_trailingSlashAwareDataRequests: true,
    v8_viteEnvironmentApi: true,
  },

  buildEnd({ viteConfig }) {
    if (viteConfig.env.VITE_SITE_URL) return;
    console.warn(
      "\nVITE_SITE_URL is not set, so the sitemap is empty and the pages have no canonical " +
        "address or preview image. Set it to the address of the site before deploying.\n",
    );
  },
} satisfies Config;
