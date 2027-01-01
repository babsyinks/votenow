import { render, screen, waitFor } from "@testing-library/react";
import type { ElectionCategory } from "features/election/types/electionCategoryType";
import { useAxios } from "hooks/useAxios";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { vi } from "vitest";

import Results from "../Results";

vi.mock("react-redux", () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));
vi.mock("react-router-dom", () => ({
  useNavigate: vi.fn(),
  useLocation: () => ({ pathname: "/token123/results" }),
}));
vi.mock("hooks/useAxios");
vi.mock("features/election/hooks/useElectionShortLink", () => ({
  __esModule: true,
  default: () => ({
    shortLink: "token123",
    electionId: "election-1",
    isLoading: false,
    error: null,
  }),
}));
vi.mock("features/timer/timerSlice", () => ({
  fetchThenSetCurrentTimerStatus: vi.fn((electionId) => ({
    type: "FETCH_TIMER",
    payload: electionId,
  })),
}));

vi.mock("features/results/components/ResultsAll", () => ({
  default: ({ result }: { result: ElectionCategory[] }) => (
    <div data-testid="results-all">{result.length} results</div>
  ),
}));
vi.mock("features/results/components/ResultsRemoved", () => ({
  default: () => <div data-testid="results-removed">No Results</div>,
}));
vi.mock("features/results/components/ResultsNotAvailable", () => ({
  default: () => <div data-testid="results-na">Not Available</div>,
}));

describe("Results component", () => {
  const mockDispatch = vi.fn();
  const mockNavigate = vi.fn();
  const mockUseDispatch = vi.mocked(useDispatch);
  const mockUseNavigate = vi.mocked(useNavigate);
  const mockUseSelector = vi.mocked(useSelector);
  const mockUseAxios = vi.mocked(useAxios);

  beforeEach(() => {
    vi.clearAllMocks();
    mockDispatch.mockImplementation(() => ({
      unwrap: () => Promise.resolve({}),
    }));
    mockUseDispatch.mockReturnValue(mockDispatch);
    mockUseNavigate.mockReturnValue(mockNavigate);
    mockUseSelector.mockImplementation((selector) => {
      if (selector.name === "userAuth") return true;
      if (selector.name === "electionStatus") return "active_election_ended";
      if (selector.name === "activeElectionId") return "election-1";
    });
  });

  it("redirects to /signin if user is not authenticated", () => {
    mockUseSelector.mockImplementation((selector) => {
      if (selector.name === "userAuth") return false;
      if (selector.name === "electionStatus") return "active_election_ended";
    });

    mockUseAxios.mockReturnValue({
      triggerRequest: vi.fn(),
      response: null,
      error: null,
      clearError: vi.fn(),
    });

    render(<Results />);

    expect(mockNavigate).toHaveBeenCalledWith("/signin", {
      replace: true,
      state: { from: "/token123/results" },
    });
  });

  it("loads the timer and election-specific results", async () => {
    const triggerRequest = vi.fn();
    mockUseAxios.mockReturnValue({
      triggerRequest,
      response: null,
      error: null,
      clearError: vi.fn(),
    });

    render(<Results />);
    await waitFor(() => {
      expect(triggerRequest).toHaveBeenCalledWith({
        params: {
          method: "GET",
          url: "/api/v1/election/details?electionId=election-1",
        },
      });
    });
    expect(mockDispatch).toHaveBeenCalled();
  });

  it("renders ResultsAll when election ended and results exist", async () => {
    mockUseAxios.mockReturnValue({
      triggerRequest: vi.fn(),
      response: { electionData: [{ id: 1 }, { id: 2 }] },
      error: null,
      clearError: vi.fn(),
    });

    render(<Results />);

    await waitFor(() => {
      expect(screen.getByTestId("results-all")).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByTestId("results-all")).toHaveTextContent("2 results");
    });
  });

  it("renders ResultsRemoved when election ended and no results", async () => {
    mockUseAxios.mockReturnValue({
      triggerRequest: vi.fn(),
      response: { electionData: [] },
      error: null,
      clearError: vi.fn(),
    });

    render(<Results />);

    await waitFor(() => {
      expect(screen.getByTestId("results-removed")).toBeInTheDocument();
    });
  });

  it("renders ResultsNotAvailable when election is still ongoing", async () => {
    mockUseSelector.mockImplementation((selector) => {
      if (selector.name === "userAuth") return true;
      if (selector.name === "electionStatus") return "active_election_live";
      if (selector.name === "activeElectionId") return "election-1";
    });

    mockUseAxios.mockReturnValue({
      triggerRequest: vi.fn(),
      response: { electionData: [{ id: 1 }] },
      error: null,
      clearError: vi.fn(),
    });

    render(<Results />);

    await waitFor(() => {
      expect(screen.getByTestId("results-na")).toBeInTheDocument();
    });
  });

  it("renders ResultsNotAvailable when the server still leaves out votes", async () => {
    mockUseAxios.mockReturnValue({
      triggerRequest: vi.fn(),
      response: { electionData: [{ id: 1 }], votesShown: false },
      error: null,
      clearError: vi.fn(),
    });

    render(<Results />);

    expect(await screen.findByTestId("results-na")).toBeInTheDocument();
    expect(screen.queryByTestId("results-all")).not.toBeInTheDocument();
  });

  it("dispatches userNotAuthenticated and redirects on error", async () => {
    mockUseAxios.mockReturnValue({
      triggerRequest: vi.fn(),
      response: null,
      error: { message: "Some error" },
      clearError: vi.fn(),
    });

    render(<Results />);

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: "user_auth/userNotAuthenticated" }),
      );
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/signin", {
        replace: true,
        state: { from: "/token123/results" },
      });
    });
  });
});
