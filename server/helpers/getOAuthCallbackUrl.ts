/**
 * Returns where a social sign-in provider sends people back to. In production that is always the
 * site's own address, as the server may have another one that only the site knows. Elsewhere it
 * depends on the address of the request.
 */
export const getOAuthCallbackUrl = (
  provider: "google" | "facebook" | "github",
): string => {
  const origin =
    process.env.NODE_ENV === "production" ? process.env.CLIENT_URL : "";
  return `${origin ?? ""}/api/v1/oauth/${provider}/callback`;
};

export default getOAuthCallbackUrl;
