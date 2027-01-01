/**
 * The Cloudflare Worker in front of the website. Cloudflare serves the files of the build itself
 * and only asks this Worker about addresses that aren't a file.
 */
export interface Env {
  /** The files of the build. */
  ASSETS: { fetch: (request: URL | Request) => Promise<Response> };
  /** The address of the Express server, such as https://api.example.com. */
  API_ORIGIN?: string;
  /** Proves to the server that a request came through this Worker. The server has the same one. */
  PROXY_SECRET?: string;
}

/** Passes a request on to the server, and tells it who the visitor is. */
const askServer = (request: Request, url: URL, env: Env): Promise<Response> => {
  if (!env.API_ORIGIN) throw new Error("API_ORIGIN is not set");

  const headers = new Headers(request.headers);
  // Never pass on what a visitor claims about themselves
  headers.delete("X-Visitor-IP");
  headers.delete("X-Proxy-Secret");
  if (env.PROXY_SECRET) {
    headers.set("X-Visitor-IP", request.headers.get("CF-Connecting-IP") ?? "");
    headers.set("X-Proxy-Secret", env.PROXY_SECRET);
  }

  const target = new URL(url.pathname + url.search, env.API_ORIGIN);
  // The browser has to follow redirects itself, for example to sign in with Google
  return fetch(new Request(target, request), { headers, redirect: "manual" });
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) return askServer(request, url, env);

    // After a new deployment, open pages may still ask for scripts of the old one
    if (url.pathname.startsWith("/assets/")) {
      return new Response("Not found", { status: 404 });
    }

    // All other pages run in the browser and start from the same HTML
    return env.ASSETS.fetch(new URL("/__spa-fallback", url));
  },
};
