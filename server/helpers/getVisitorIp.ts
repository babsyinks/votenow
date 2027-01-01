import type { Request } from "express";

import isSameText from "../utils/isSameText";

/**
 * Returns the visitor's IP address. Behind the Cloudflare Worker every request seems to come from
 * Cloudflare, so the Worker sends the real address along with PROXY_SECRET. Without the right
 * secret that address is ignored, because anyone could have made it up.
 */
export const getVisitorIp = (req: Request): string => {
  const expected = process.env.PROXY_SECRET;
  const given = req.get("X-Proxy-Secret");
  const visitorIp = req.get("X-Visitor-IP");
  const isFromWorker = expected && given && isSameText(given, expected);
  return (isFromWorker && visitorIp) || req.ip || "";
};

export default getVisitorIp;
