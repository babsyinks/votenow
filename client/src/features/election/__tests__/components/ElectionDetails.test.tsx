import { render, screen, waitFor } from "@testing-library/react";
import {
  userAuth,
  userAuthenticated,
  userNotAuthenticated,
} from "features/auth/userAuthSlice";
import ElectionDetails from "features/election/components/ElectionDetails";
import {
  activeElectionId,
  allElectionData,
  setAllElectionData,
  setVoteCountdownSeconds,
  setVotesShown,
  usesVoterKeys,
} from "features/election/electionSlice";
import { ElectionCategory } from "features/election/types/electionCategoryType";
import { setUserInfo } from "features/user/userSlice";
import { useAxios } from "hooks/useAxios";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { vi, type Mock } from "vitest";

vi.mock("react-redux", () => ({
  useSelector: vi.fn(),
  useDispatch: vi.fn(),
}));

vi.mock("react-router-dom", () => ({
  useNavigate: vi.fn(),
  useLocation: () => ({ pathname: "/_wZCZdux/vote" }),
}));

vi.mock(
  "features/election/components/notAuthorized/RedirectToNotAuthorized",
  () => ({
    default: ({ electionName }: { electionName: string }) => (
      <p>Not authorized for {electionName}</p>
    ),
  }),
);

vi.mock("hooks/useAxios", () => ({
  useAxios: vi.fn(),
}));

vi.mock("features/election/components/ElectionDetailsAllData", () => ({
  __esModule: true,
  default: ({
    listOfElectionData,
  }: {
    listOfElectionData: ElectionCategory[];
  }) => <div data-testid="all-data">{JSON.stringify(listOfElectionData)}</div>,
}));

vi.mock("features/election/components/ElectionDetailsNoData", () => ({
  __esModule: true,
  default: () => <div data-testid="no-data">No Election Data</div>,
}));

describe("ElectionDetails", () => {
  const mockDispatch = vi.fn();
  const mockNavigate = vi.fn();
  const mockUseDispatch = vi.mocked(useDispatch);
  const mockUseSelector = vi.mocked(useSelector);
  const mockUseNavigate = vi.mocked(useNavigate);

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseDispatch.mockReturnValue(mockDispatch);
    mockUseNavigate.mockReturnValue(mockNavigate);
  });

  const mockUseAxios = ({
    response = null,
    error = null,
  }: {
    response?: unknown;
    error?: unknown;
  }) => {
    const triggerRequest = vi.fn(() => Promise.resolve());
    (useAxios as Mock).mockReturnValue({
      response,
      error,
      triggerRequest,
    });
    return triggerRequest;
  };

  it("redirects to sign-in while preserving the election path", () => {
    mockUseSelector.mockImplementation((selectorFn) => {
      if (selectorFn === userAuth) return false;
      if (selectorFn === allElectionData) return [];
    });

    mockUseAxios({});

    render(<ElectionDetails electionName="Executive Election" />);
    expect(mockNavigate).toHaveBeenCalledWith("/signin", {
      replace: true,
      state: { from: "/_wZCZdux/vote" },
    });
  });

  it("renders ElectionDetailsNoData if election data is empty", async () => {
    mockUseSelector.mockImplementation((selectorFn) => {
      if (selectorFn === userAuth) return true;
      if (selectorFn === allElectionData) return [];
      if (selectorFn === activeElectionId) return "election-1";
    });

    const mockResponse = {
      electionData: [],
      username: "testuser",
      userId: "123",
      role: "admin",
    };

    const triggerRequest = mockUseAxios({ response: mockResponse });

    render(<ElectionDetails electionName="Executive Election" />);
    await waitFor(() => expect(triggerRequest).toHaveBeenCalled());

    expect(mockDispatch).toHaveBeenCalledWith(setAllElectionData([]));
    expect(mockDispatch).toHaveBeenCalledWith(
      userAuthenticated({ role: "admin" }),
    );
    expect(mockDispatch).toHaveBeenCalledWith(
      setUserInfo({ username: "testuser", userId: "123", role: "admin" }),
    );

    expect(screen.getByTestId("no-data")).toBeInTheDocument();
  });

  it("renders ElectionDetailsAllData if election data exists", async () => {
    const electionData = [{ position: "President", contestants: ["A", "B"] }];

    mockUseSelector.mockImplementation((selectorFn) => {
      if (selectorFn === userAuth) return true;
      if (selectorFn === allElectionData) return electionData;
      if (selectorFn === activeElectionId) return "election-1";
    });

    const mockResponse = {
      electionData,
      votesShown: false,
      voteCountdownSeconds: 5,
      username: "testuser",
      userId: "123",
      role: "user",
    };

    const triggerRequest = mockUseAxios({ response: mockResponse });

    render(<ElectionDetails electionName="Executive Election" />);
    await waitFor(() => expect(triggerRequest).toHaveBeenCalled());

    expect(screen.getByTestId("all-data")).toHaveTextContent("President");
    expect(mockDispatch).toHaveBeenCalledWith(setVotesShown(false));
    expect(mockDispatch).toHaveBeenCalledWith(setVoteCountdownSeconds(5));
  });

  it("requests only the contestants for the active election", async () => {
    mockUseSelector.mockImplementation((selectorFn) => {
      if (selectorFn === userAuth) return true;
      if (selectorFn === allElectionData) return [];
      if (selectorFn === activeElectionId) return "election-1";
    });

    const triggerRequest = mockUseAxios({});
    render(<ElectionDetails electionName="Executive Election" />);

    await waitFor(() => {
      expect(triggerRequest).toHaveBeenCalledWith({
        params: {
          method: "GET",
          url: "/api/v1/election/details?electionId=election-1",
        },
      });
    });
  });

  it("leaves the account on this device alone for voters without one", async () => {
    mockUseSelector.mockImplementation((selectorFn) => {
      if (selectorFn === usesVoterKeys) return true;
      if (selectorFn === userAuth) return false;
      if (selectorFn === allElectionData) return [];
      if (selectorFn === activeElectionId) return "election-1";
    });
    const triggerRequest = mockUseAxios({
      response: {
        electionData: [{ position: "President", contestants: [] }],
        votesShown: true,
        username: "Ada",
        userId: "ballot-1",
        role: "user",
      },
    });

    render(<ElectionDetails electionName="Executive Election" />);
    await waitFor(() => expect(triggerRequest).toHaveBeenCalled());
    expect(mockDispatch).toHaveBeenCalledWith(
      setUserInfo({ username: "Ada", userId: "ballot-1", role: "user" }),
    );
    expect(mockDispatch).not.toHaveBeenCalledWith(
      userAuthenticated({ role: "user" }),
    );
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("shows nothing of the election before the server has answered", () => {
    mockUseSelector.mockImplementation((selectorFn) => {
      if (selectorFn === userAuth) return true;
      if (selectorFn === allElectionData) return [{ position: "President" }];
      if (selectorFn === activeElectionId) return "election-1";
    });
    mockUseAxios({});

    render(<ElectionDetails electionName="Executive Election" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading election");
    expect(screen.queryByTestId("all-data")).not.toBeInTheDocument();
  });

  it("sends people who may not vote to another page, still signed in", () => {
    mockUseSelector.mockImplementation((selectorFn) => {
      if (selectorFn === userAuth) return true;
      if (selectorFn === allElectionData) return [];
      if (selectorFn === activeElectionId) return "election-1";
    });
    mockUseAxios({ error: { message: "Not listed", code: "NOT_A_VOTER" } });

    render(<ElectionDetails electionName="Executive Election" />);
    expect(
      screen.getByText("Not authorized for Executive Election"),
    ).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(mockDispatch).not.toHaveBeenCalledWith(userNotAuthenticated());
    expect(screen.queryByTestId("all-data")).not.toBeInTheDocument();
  });

  it("dispatches userNotAuthenticated and preserves election path on error", async () => {
    mockUseSelector.mockImplementation((selectorFn) => {
      if (selectorFn === userAuth) return true;
      if (selectorFn === allElectionData) return [];
      if (selectorFn === activeElectionId) return "election-1";
    });

    const triggerRequest = mockUseAxios({ error: "Some error" });

    render(<ElectionDetails electionName="Executive Election" />);
    await waitFor(() => expect(triggerRequest).toHaveBeenCalled());

    expect(mockDispatch).toHaveBeenCalledWith(userNotAuthenticated());
    expect(mockNavigate).toHaveBeenCalledWith("/signin", {
      replace: true,
      state: { from: "/_wZCZdux/vote" },
    });
  });
});
