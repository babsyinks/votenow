import { render, screen } from "@testing-library/react";
import { ContestantButtonVoteProps } from "features/election/components/contestant/buttons/ContestantButtonVote";
import { ContestantButtonVoteCompletedProps } from "features/election/components/contestant/buttons/ContestantButtonVoteCompleted";
import { ContestantProfileLinkProps } from "features/election/components/contestant/buttons/ContestantProfileLink";
import { ContestantFrameProps } from "features/election/components/contestant/ContestantFrame";
import ContestantMainView from "features/election/components/contestant/ContestantMainView";
import { ContestantMainInfoProps } from "features/election/components/contestant/info/ContestantMainInfo";
import { areVotesShown, usesVoterKeys } from "features/election/electionSlice";
import { useSelector } from "react-redux";
import { vi, type Mock } from "vitest";

vi.mock("react-redux", () => ({
  useSelector: vi.fn(),
}));

vi.mock("features/election/components/contestant/ContestantFrame", () => ({
  default: ({ children }: ContestantFrameProps) => (
    <div data-testid="contestant-frame">{children}</div>
  ),
}));

vi.mock(
  "features/election/components/contestant/info/ContestantMainInfo",
  () => ({
    default: (props: ContestantMainInfoProps) => (
      <div data-testid="main-info">{JSON.stringify(props)}</div>
    ),
  }),
);

vi.mock(
  "features/election/components/contestant/buttons/ContestantButtonManifesto",
  () => ({
    default: () => <button data-testid="button-manifesto">Manifesto</button>,
  }),
);

vi.mock(
  "features/election/components/contestant/buttons/ContestantButtonVote",
  () => ({
    default: ({ contestantId, position }: ContestantButtonVoteProps) => (
      <button data-testid="button-vote">{`Vote for ${contestantId} as ${position}`}</button>
    ),
  }),
);

vi.mock(
  "features/election/components/contestant/buttons/ContestantButtonVoteCompleted",
  () => ({
    default: ({ votedFor }: ContestantButtonVoteCompletedProps) => (
      <span data-testid="button-vote-completed">
        {votedFor === undefined && "Choice hidden"}
        {votedFor === true && "You voted"}
        {votedFor === false && "You didn't vote"}
      </span>
    ),
  }),
);

vi.mock(
  "features/election/components/contestant/buttons/ContestantProfileLink",
  () => ({
    default: ({ contestant }: ContestantProfileLinkProps) => (
      <a href="/profile">{`Profile of ${contestant.contestant_id}`}</a>
    ),
  }),
);

describe("ContestantMainView", () => {
  const baseProps = {
    contestant: {
      contestant_id: "c123",
      firstname: "John",
      surname: "Doe",
      picture: "http://example.com/pic.jpg",
      manifesto: "manifesto",
      votes: [],
    },
    position: "President",
    totalVotes: 100,
    isButtonDisabled: false,
    votePercentColor: { c123: "green" },
    manifestoControl: {
      showManifesto: true,
      setShowManifesto: vi.fn(),
    },
  };

  const mockSelectors = ({ votesShown = true, isKeyVoter = false } = {}) =>
    (useSelector as unknown as Mock).mockImplementation((selector) => {
      if (selector === areVotesShown) return votesShown;
      if (selector === usesVoterKeys) return isKeyVoter;
      return { userId: "u1" };
    });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all base components inside ContestantFrame", () => {
    mockSelectors();

    render(<ContestantMainView {...baseProps} />);

    expect(screen.getByTestId("contestant-frame")).toBeInTheDocument();
    expect(screen.getByTestId("main-info")).toBeInTheDocument();
    expect(screen.getByTestId("button-manifesto")).toBeInTheDocument();
    expect(screen.getByTestId("button-vote")).toHaveTextContent(
      "Vote for c123 as President",
    );
    expect(
      screen.getByRole("link", { name: "Profile of c123" }),
    ).toBeInTheDocument();
  });

  it("renders ContestantButtonVoteCompleted with votedFor=true when user has voted", () => {
    mockSelectors();

    render(
      <ContestantMainView
        {...baseProps}
        isButtonDisabled={true}
        contestant={{ ...baseProps.contestant, votes: ["u1"] }}
      />,
    );

    expect(screen.queryByTestId("button-vote")).not.toBeInTheDocument();
    expect(screen.getByTestId("button-vote-completed")).toHaveTextContent(
      "You voted",
    );
  });

  it("renders ContestantButtonVoteCompleted with votedFor=false when user has NOT voted", () => {
    mockSelectors();

    render(
      <ContestantMainView
        {...baseProps}
        isButtonDisabled={true}
        contestant={{ ...baseProps.contestant, votes: ["u2", "u3"] }}
      />,
    );

    expect(screen.queryByTestId("button-vote")).not.toBeInTheDocument();
    expect(screen.getByTestId("button-vote-completed")).toHaveTextContent(
      "You didn't vote",
    );
  });

  it.each([true, false])(
    "tells ContestantMainInfo whether votes are shown: %s",
    (votesShown) => {
      mockSelectors({ votesShown });
      const contestant = { ...baseProps.contestant, votes: ["u1"] };

      render(
        <ContestantMainView
          {...baseProps}
          isButtonDisabled={true}
          contestant={contestant}
        />,
      );

      const mainInfo = JSON.parse(screen.getByTestId("main-info").textContent);
      expect(mainInfo.votesShown).toBe(votesShown);
      expect(screen.getByTestId("button-vote-completed")).toHaveTextContent(
        "You voted",
      );
    },
  );

  it("only says that a voter without an account voted, not for whom", () => {
    mockSelectors({ isKeyVoter: true });

    render(
      <ContestantMainView
        {...baseProps}
        isButtonDisabled={true}
        contestant={{ ...baseProps.contestant, votes: ["hidden"] }}
      />,
    );

    expect(screen.getByTestId("button-vote-completed")).toHaveTextContent(
      "Choice hidden",
    );
  });

  it("passes correct props to ContestantMainInfo", () => {
    mockSelectors();

    render(<ContestantMainView {...baseProps} />);

    const mainInfo = JSON.parse(screen.getByTestId("main-info").textContent);
    expect(mainInfo.contestant).toEqual(baseProps.contestant);
    expect(mainInfo.totalVotes).toBe(100);
    expect(mainInfo.showInfo).toBe(false);
    expect(mainInfo.votePercentColor).toEqual(baseProps.votePercentColor);
  });
});
