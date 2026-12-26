import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { useAxios } from "hooks/useAxios";
import { vi } from "vitest";

import { ElectionScheduleSection } from "../ElectionScheduleSection";
import { ElectionVotingLinkActions } from "../ElectionVotingLinkActions";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("hooks/useAxios", () => ({
  useAxios: vi.fn(),
}));

describe("ElectionVotingLinkActions", () => {
  const votingLink = "https://vote.example/short1234/vote";
  const mockedUseAxios = vi.mocked(useAxios);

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

  it("displays the election link after scheduling succeeds", async () => {
    const triggerRequest = vi.fn().mockResolvedValue({
      startDate: "2026-12-22T10:00:00.000Z",
      endDate: "2026-12-22T12:00:00.000Z",
    });
    mockedUseAxios.mockReturnValue({
      response: null,
      error: null,
      triggerRequest,
      clearError: vi.fn(),
    });

    render(
      <ElectionScheduleSection
        electionId="election-1"
        shortLink="https://vote.example/short1234"
      />,
    );
    fireEvent.change(screen.getByLabelText(/Start Date & Time/i), {
      target: { value: "2026-12-22T10:00" },
    });
    fireEvent.change(screen.getByLabelText(/End Date & Time/i), {
      target: { value: "2026-12-22T12:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Set Schedule/i }));

    expect(await screen.findByText(votingLink)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy voting link" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Share voting link" }),
    ).toBeInTheDocument();
  });
});
