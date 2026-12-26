import { Copy, Share2 } from "lucide-react";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { useVotingLink } from "features/election-manager-dashboard/hooks/useVotingLink";

interface ElectionVotingLinkActionsProps {
  url: string;
}

export const ElectionVotingLinkActions = ({
  url,
}: ElectionVotingLinkActionsProps) => {
  const { copyLink, shareLink } = useVotingLink(url);

  return (
    <div className="flex min-w-0 grow basis-80 flex-wrap items-center justify-between gap-3">
      <p className="min-w-0">
        <strong>Voting link</strong>{" "}
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="break-all text-primary underline underline-offset-4"
        >
          {url}
        </a>
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          aria-label="Copy voting link"
          onClick={copyLink}
        >
          <Copy aria-hidden="true" />
          Copy
        </Button>
        <Button aria-label="Share voting link" onClick={shareLink}>
          <Share2 aria-hidden="true" />
          Share
        </Button>
      </div>
    </div>
  );
};
