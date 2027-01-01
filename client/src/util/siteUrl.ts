/** The address of the site without a slash at the end, or "" if the build wasn't given one. */
export const siteUrl = (import.meta.env.VITE_SITE_URL ?? "").replace(
  /\/+$/,
  "",
);
