import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/features/election-manager-dashboard/components/ui/Button";

interface ElectionVotingLinkActionsProps {
  url: string;
}

export const ElectionVotingLinkActions = ({
  url,
}: ElectionVotingLinkActionsProps) => {
  const copyLink = async () => {
    if (!navigator.clipboard?.writeText) {
      toast.error("Clipboard access is unavailable in this browser.");
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Voting link copied.");
    } catch {
      toast.error("Could not copy the voting link.");
    }
  };

  const shareLink = async () => {
    if (!navigator.share) {
      if (!navigator.clipboard?.writeText) {
        toast.error("Sharing and clipboard access are unavailable in this browser.");
        return;
      }

      try {
        await navigator.clipboard.writeText(url);
        toast.success("Sharing is unavailable; voting link copied instead.");
      } catch {
        toast.error("Could not copy the voting link.");
      }
      return;
    }

    try {
      await navigator.share({ title: "Election voting link", url });
      toast.success("Voting link shared.");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      toast.error("Could not share the voting link.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Copy voting link"
        title="Copy voting link"
        onClick={copyLink}
      >
        <Copy aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Share voting link"
        title="Share voting link"
        onClick={shareLink}
      >
        <Share2 aria-hidden="true" />
      </Button>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="min-w-0 break-all text-primary underline"
      >
        {url}
      </a>
    </div>
  );
};
