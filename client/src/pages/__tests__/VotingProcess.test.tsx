import { render, screen } from "@testing-library/react";
import { timerData } from "features/timer/timerSlice";
import useCountdownStatus from "hooks/useCountdownStatus";
import VotingProcess from "pages/VotingProcess";
import { useSelector, useDispatch } from "react-redux";
import { vi } from "vitest";

vi.useFakeTimers().setSystemTime(1753795664000);

vi.mock("features/election/components/ElectionDetails", () => ({
  default: () => (
    <div data-testid="election-details">ElectionDetails Component</div>
  ),
}));
vi.mock(
  "features/timer/components/preElectionTimer/PreElectionCountDown",
  () => ({
    default: () => (
      <div data-testid="pre-election-countdown">
        PreElectionCountDown Component
      </div>
    ),
  }),
);

vi.mock("react-redux", () => ({
  useSelector: vi.fn(),
  useDispatch: vi.fn(),
}));

vi.mock("features/timer/timerSlice", () => ({
  timerData: vi.fn(),
}));

vi.mock("features/election/electionSlice", () => ({
  activeElectionId: vi.fn(() => null),
  setActiveElectionId: vi.fn((id) => ({
    type: "SET_ACTIVE_ELECTION",
    payload: id,
  })),
  setUsesVoterKeys: vi.fn(),
  setVoterSession: vi.fn(),
  voterSession: vi.fn(),
  setAllElectionData: vi.fn((data) => ({
    type: "SET_ELECTION_DATA",
    payload: data,
  })),
}));

vi.mock("features/election/hooks/useElectionShortLink", () => ({
  __esModule: true,
  default: () => ({
    shortLink: undefined,
    electionId: null,
    isLoading: false,
    error: null,
  }),
}));

vi.mock("hooks/useCountdownStatus", () => ({ default: vi.fn() }));

describe("VotingProcess", () => {
  const NOW = Date.now();
  const mockDispatch = vi.fn();
  const mockUseDispatch = vi.mocked(useDispatch);
  const mockTimerData = vi.mocked(timerData);
  const mockUseSelector = vi.mocked(useSelector);

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseDispatch.mockReturnValue(mockDispatch);
  });

  it("requires an election-specific link instead of loading all contestants", () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({ timer: { startDate: NOW } }),
    );
    mockTimerData.mockReturnValue({ startDate: NOW });

    render(<VotingProcess />);
    expect(
      screen.getByText(
        "Open this election using its election-specific voting link.",
      ),
    ).toBeInTheDocument();
  });

  it("calls useCountdownStatus with timer.startDate", () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({ timer: { startDate: NOW } }),
    );
    mockTimerData.mockReturnValue({ startDate: NOW });

    render(<VotingProcess />);
    expect(useCountdownStatus).toHaveBeenCalledWith(NOW);
  });

  it("calls useCountdownStatus with Date.now if there is no start date", () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({ timer: { startDate: undefined } }),
    );
    mockTimerData.mockReturnValue({ startDate: undefined });

    render(<VotingProcess />);
    expect(useCountdownStatus).toHaveBeenCalledWith(NOW);
  });

  it("does not render election data without an election-specific link", () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({ timer: { startDate: NOW + 10000 } }),
    );
    mockTimerData.mockReturnValue({ startDate: NOW + 10000 });

    render(<VotingProcess />);
    expect(
      screen.getByText(/election-specific voting link/i),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("election-details")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("pre-election-countdown"),
    ).not.toBeInTheDocument();
  });
});
