import { toast } from "sonner";

/** Copies or shares an election's voting link and reports the outcome in a toast. */
export const useVotingLink = (url: string) => {
  const copy = async (successMessage: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(successMessage);
    } catch {
      toast.error("Could not copy the voting link.");
    }
  };

  const copyLink = async () => {
    if (!navigator.clipboard?.writeText) {
      toast.error("Clipboard access is unavailable in this browser.");
      return;
    }
    await copy("Voting link copied.");
  };

  const shareLink = async () => {
    if (!navigator.share) {
      if (!navigator.clipboard?.writeText) {
        toast.error(
          "Sharing and clipboard access are unavailable in this browser.",
        );
        return;
      }
      await copy("Sharing is unavailable; voting link copied instead.");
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

  return { copyLink, shareLink };
};
