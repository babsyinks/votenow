import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { vi } from "vitest";

import { ElectionVotingLinkActions } from "../ElectionVotingLinkActions";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("ElectionVotingLinkActions", () => {
  const votingLink = "https://vote.example/short1234/vote";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("copies the displayed voting link", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<ElectionVotingLinkActions url={votingLink} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy voting link" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(votingLink);
    });
    expect(toast.success).toHaveBeenCalledWith("Voting link copied.");
  });

  it("uses the browser share sheet for the displayed voting link", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: share,
    });

    render(<ElectionVotingLinkActions url={votingLink} />);
    fireEvent.click(screen.getByRole("button", { name: "Share voting link" }));

    await waitFor(() => {
      expect(share).toHaveBeenCalledWith({
        title: "Election voting link",
        url: votingLink,
      });
    });
    expect(toast.success).toHaveBeenCalledWith("Voting link shared.");
  });

  it("says so when the link could not be copied", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });

    render(<ElectionVotingLinkActions url={votingLink} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy voting link" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Could not copy the voting link.",
      );
    });
  });
});
