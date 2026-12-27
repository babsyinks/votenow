import { useAxios } from "hooks/useAxios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

interface ElectionShortLinkResponse {
  election_id: string;
  name: string;
}

export default function useElectionShortLink() {
  const { shortLink } = useParams<{ shortLink: string }>();
  const { response, error, triggerRequest } =
    useAxios<ElectionShortLinkResponse>();
  const [loadedShortLink, setLoadedShortLink] = useState<string | null>(null);

  useEffect(() => {
    if (!shortLink) return;

    let isCurrentRequest = true;
    setLoadedShortLink(null);

    const resolveShortLink = async () => {
      await triggerRequest({
        params: {
          method: "GET",
          url: `/api/v1/election/short-link/${encodeURIComponent(shortLink)}`,
        },
      });
      if (isCurrentRequest) setLoadedShortLink(shortLink);
    };

    void resolveShortLink();
    return () => {
      isCurrentRequest = false;
    };
  }, [shortLink, triggerRequest]);

  const hasLoadedCurrentLink = loadedShortLink === shortLink;

  return {
    shortLink,
    electionId: hasLoadedCurrentLink ? (response?.election_id ?? null) : null,
    isLoading: Boolean(shortLink) && !hasLoadedCurrentLink,
    error: hasLoadedCurrentLink ? error : null,
  };
}
