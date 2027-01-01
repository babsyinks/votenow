import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ContestantButtonVote from "features/election/components/contestant/buttons/ContestantButtonVote";
import {
  activeElectionId,
  setVoterSession,
  updateVotes,
  usesVoterKeys,
} from "features/election/electionSlice";
import { useAxios } from "hooks/useAxios";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import { vi, type Mock } from "vitest";

vi.mock("react-redux", () => ({
  useSelector: vi.fn(),
  useDispatch: vi.fn(),
}));
vi.mock("hooks/useAxios", () => ({
  useAxios: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

vi.mock("features/election/electionSlice", () => ({
  activeElectionId: vi.fn(),
  updateVotes: vi.fn(),
  usesVoterKeys: vi.fn(),
  voteCountdownSeconds: vi.fn(),
  setVoterSession: vi.fn((payload) => ({ type: "SET_SESSION", payload })),
}));

describe("ContestantButtonVote", () => {
  let mockDispatch: Mock;
  let mockTriggerRequest: Mock;
  let mockedUseDispatch = vi.mocked(useDispatch);
  let mockedUseSelector = vi.mocked(useSelector);
  let mockedUseAxios = vi.mocked(useAxios);

  const defaultProps = {
    contestantId: "abc123",
    position: "president",
  };

  beforeEach(() => {
    mockDispatch = vi.fn();
    mockTriggerRequest = vi.fn();

    mockedUseDispatch.mockReturnValue(mockDispatch);
    mockedUseSelector.mockImplementation((selector) =>
      selector === activeElectionId ? "election-1" : undefined,
    );
    mockedUseAxios.mockReturnValue({
      response: null,
      error: null,
      triggerRequest: mockTriggerRequest,
      clearError: vi.fn(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders vote button enabled by default", () => {
    render(<ContestantButtonVote {...defaultProps} />);
    const button = screen.getByRole("button", { name: /vote/i });
    expect(button).toBeInTheDocument();
    expect(button).toBeEnabled();
  });

  it.each([true, false])(
    "looks up a voter's session again when a vote fails, if they have no account: %s",
    (isKeyVoter) => {
      mockedUseSelector.mockImplementation((selector) =>
        selector === usesVoterKeys ? isKeyVoter : "election-1",
      );
      mockedUseAxios.mockReturnValue({
        response: null,
        error: { message: "Your session has ended" },
        triggerRequest: mockTriggerRequest,
        clearError: vi.fn(),
      });
      render(<ContestantButtonVote {...defaultProps} />);
      expect(toast.error).toHaveBeenCalledWith("Your vote was not counted", {
        description: "Your session has ended",
      });
      expect(mockDispatch.mock.calls).toEqual(
        isKeyVoter ? [[setVoterSession("unknown")]] : [],
      );
    },
  );

  it("disables button when clicked and calls triggerRequest", async () => {
    render(<ContestantButtonVote {...defaultProps} />);
    const button = screen.getByRole("button", { name: /vote/i });

    fireEvent.click(button);
    expect(button).toBeDisabled();

    await waitFor(() => {
      expect(mockTriggerRequest).toHaveBeenCalledWith({
        params: {
          method: "POST",
          url: "/api/v1/election/vote",
          data: {
            contestantId: defaultProps.contestantId,
            electionId: "election-1",
          },
        },
      });
    });
  });

  it("disables voting when there is no election context", () => {
    mockedUseSelector.mockReturnValue(null);

    render(<ContestantButtonVote {...defaultProps} />);

    expect(screen.getByRole("button", { name: /vote/i })).toBeDisabled();
  });

  it("dispatches updateVotes when response is present", async () => {
    const mockResponse = {
      positionVotes: ["id1", "id2", "id3", "id4", "id5"],
      contestantVotes: ["id1", "id2", "id3"],
      votesShown: true,
    };

    mockedUseAxios.mockReturnValue({
      response: mockResponse,
      error: null,
      triggerRequest: mockTriggerRequest,
      clearError: vi.fn(),
    });

    render(<ContestantButtonVote {...defaultProps} />);

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(
        updateVotes({
          positionVotes: mockResponse.positionVotes,
          contestantVotes: mockResponse.contestantVotes,
          contestantId: defaultProps.contestantId,
          position: defaultProps.position,
          votesShown: true,
        }),
      );
    });
  });

  it("says why a vote was refused and lets the voter try again", async () => {
    mockedUseAxios.mockReturnValue({
      response: null,
      error: { message: "Voting has closed" },
      triggerRequest: mockTriggerRequest,
      clearError: vi.fn(),
    });

    render(<ContestantButtonVote {...defaultProps} />);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Your vote was not counted", {
        description: "Voting has closed",
      });
    });
    expect(screen.getByRole("button", { name: /vote/i })).toBeEnabled();
  });
});
