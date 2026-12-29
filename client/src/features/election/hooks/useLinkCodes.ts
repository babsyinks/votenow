import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** What a voter signs in with when they have no account. */
export interface VoterCodes {
  voterId: string;
  key: string;
}

/** Matches what comes after "#" in a personal link, e.g. "#48217730-K7PM9QXT". */
const LINK_CODES = /^#(\d+)-([a-z0-9]+)/i;

const readCodes = (hash: string): VoterCodes | null => {
  const [, voterId, key] = LINK_CODES.exec(hash) ?? [];
  return key ? { voterId, key } : null;
};

/**
 * Reads the Voter ID and Key from a personal link, then takes them out of the address bar so nobody
 * else sees or copies them. They are kept until they are cleared or another link is opened.
 */
export default function useLinkCodes() {
  const { hash, pathname, search } = useLocation();
  const navigate = useNavigate();
  const [codes, setCodes] = useState(() => readCodes(hash));

  useEffect(() => {
    const found = readCodes(hash);
    if (!found) return;
    setCodes(found);
    navigate({ pathname, search }, { replace: true });
  }, [hash, navigate, pathname, search]);

  const clearCodes = useCallback(() => setCodes(null), []);

  return { codes, clearCodes };
}
