import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { store } from "app/rootReducer";
import axios, { type AxiosRequestConfig } from "axios";
import ElectivePositionDetails from "features/election/components/ElectivePositionDetails";
import {
  setActiveElectionId,
  setAllElectionData,
  setUsesVoterKeys,
  setVoteCountdownSeconds,
} from "features/election/electionSlice";
import { isAnyVotePending } from "features/election/pendingVotesSlice";
import { setUserInfo } from "features/user/userSlice";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { toast } from "sonner";
import { vi } from "vitest";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

const originalAdapter = axios.defaults.adapter;
/** The contestants that votes were sent for. */
let sentVotes: string[];
let refusal: string | null;

const adapter = async (config: AxiosRequestConfig) => {
  const { contestantId } = JSON.parse(config.data);
  sentVotes.push(contestantId);
  if (refusal) {
    const response = { status: 403, data: { error: { message: refusal } } };
    throw Object.assign(new Error("Failed"), { config, response });
  }
  const data = {
    positionVotes: ["ada"],
    contestantVotes: ["ada"],
    votesShown: true,
  };
  return { status: 200, data, statusText: "", headers: {}, config };
};

const getCategory = (position: string, firstnames: string[]) => ({
  position,
  positionVotes: [],
  contestants: firstnames.map((firstname) => ({
    contestant_id: firstname,
    firstname,
    surname: "Eze",
    manifesto: "",
    picture: "",
    votes: [],
  })),
});

const renderBallot = (countdownSeconds: number | null) => {
  store.dispatch(setVoteCountdownSeconds(countdownSeconds));
  return render(
    <Provider store={store}>
      <MemoryRouter>
        {["President", "Treasurer"].map((position) => (
          <section key={position} aria-label={position}>
            <ElectivePositionDetails
              contestantsDetailsByPosition={{ position }}
            />
          </section>
        ))}
      </MemoryRouter>
    </Provider>,
  );
};

const buttons = (position: string, name: RegExp | string) =>
  within(screen.getByRole("region", { name: position })).queryAllByRole(
    "button",
    { name },
  );

/** Whether the browser would ask before it closes or reloads the page. */
const asksBeforeLeaving = () =>
  !window.dispatchEvent(new Event("beforeunload", { cancelable: true }));

const waitSeconds = (seconds: number) =>
  act(() => vi.advanceTimersByTimeAsync(seconds * 1000));

describe("vote cancelling", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    sentVotes = [];
    refusal = null;
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
    store.dispatch(setActiveElectionId("election-1"));
    store.dispatch(setUsesVoterKeys(false));
    store.dispatch(
      setUserInfo({ username: "ada", userId: "ada", role: "user" }),
    );
    store.dispatch(
      setAllElectionData([
        getCategory("President", ["Chidi", "Halima"]),
        getCategory("Treasurer", ["Bola"]),
      ]),
    );
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
    vi.useRealTimers();
  });

  it("sends a vote right away when it is off", async () => {
    renderBallot(null);
    fireEvent.click(buttons("President", "Vote")[0]);
    expect(buttons("President", /Cancel/)).toHaveLength(0);
    await waitSeconds(0);
    expect(sentVotes).toEqual(["Chidi"]);
  });

  it("counts down on the button, and sends the vote only at zero", async () => {
    renderBallot(5);
    fireEvent.click(buttons("President", "Vote")[0]);
    for (const left of [5, 4, 3, 2, 1]) {
      const [button] = buttons("President", `Click to Cancel (${left})`);
      expect(button).toBeEnabled();
      expect(button).toHaveClass("cancel-btn");
      expect(sentVotes).toEqual([]);
      await waitSeconds(1);
    }
    expect(sentVotes).toEqual(["Chidi"]);
    expect(buttons("President", /Vote|Cancel/)).toHaveLength(0);
    expect(isAnyVotePending(store.getState())).toBe(false);
    await waitSeconds(10);
    expect(sentVotes).toHaveLength(1);
  });

  it("never sends a cancelled vote, and counts from the start the next time", async () => {
    renderBallot(3);
    fireEvent.click(buttons("President", "Vote")[0]);
    await waitSeconds(2);
    fireEvent.click(buttons("President", "Click to Cancel (1)")[0]);
    expect(buttons("President", "Vote")).toHaveLength(2);
    await waitSeconds(10);
    expect(sentVotes).toEqual([]);

    fireEvent.click(buttons("President", "Vote")[1]);
    expect(buttons("President", "Click to Cancel (3)")).toHaveLength(1);
    await waitSeconds(3);
    expect(sentVotes).toEqual(["Halima"]);
  });

  it("doesn't cancel a vote with the second click of a double-click", async () => {
    renderBallot(3);
    fireEvent.click(buttons("President", "Vote")[0], { detail: 1 });
    fireEvent.click(buttons("President", /Cancel/)[0], { detail: 2 });
    await waitSeconds(3);
    expect(sentVotes).toEqual(["Chidi"]);
  });

  it("allows one pending vote for each position", async () => {
    renderBallot(5);
    fireEvent.click(buttons("President", "Vote")[0]);
    expect(buttons("President", "Vote")[0]).toBeDisabled();
    // The manifesto would take the place of the cancel button.
    const [ofChidi, ofHalima] = buttons("President", "Read Manifesto");
    expect(ofChidi).toBeDisabled();
    expect(ofHalima).toBeEnabled();

    await waitSeconds(2);
    fireEvent.click(buttons("Treasurer", "Vote")[0]);
    expect(buttons("President", "Click to Cancel (3)")).toHaveLength(1);
    expect(buttons("Treasurer", "Click to Cancel (5)")).toHaveLength(1);
    await waitSeconds(5);
    expect(sentVotes).toEqual(["Chidi", "Bola"]);
  });

  it("lets the voter try again when the vote is refused", async () => {
    refusal = "Voting has closed";
    renderBallot(3);
    fireEvent.click(buttons("President", "Vote")[0]);
    await waitSeconds(3);
    expect(toast.error).toHaveBeenCalledWith("Your vote was not counted", {
      description: "Voting has closed",
    });
    const voteButtons = buttons("President", "Vote");
    expect(voteButtons).toHaveLength(2);
    voteButtons.forEach((button) => expect(button).toBeEnabled());
  });

  it("makes the browser ask before the page is closed, only while counting down", async () => {
    const { unmount } = renderBallot(3);
    expect(asksBeforeLeaving()).toBe(false);
    fireEvent.click(buttons("President", "Vote")[0]);
    expect(asksBeforeLeaving()).toBe(true);
    fireEvent.click(buttons("President", /Cancel/)[0]);
    expect(asksBeforeLeaving()).toBe(false);

    fireEvent.click(buttons("President", "Vote")[0]);
    fireEvent.click(buttons("Treasurer", "Vote")[0]);
    fireEvent.click(buttons("Treasurer", /Cancel/)[0]);
    await waitSeconds(2);
    expect(asksBeforeLeaving()).toBe(true);
    await waitSeconds(1);
    expect(sentVotes).toEqual(["Chidi"]);
    expect(asksBeforeLeaving()).toBe(false);

    fireEvent.click(buttons("Treasurer", "Vote")[0]);
    unmount();
    expect(asksBeforeLeaving()).toBe(false);
  });

  it("says so when the page goes away before the vote is sent", async () => {
    const { unmount } = renderBallot(5);
    fireEvent.click(buttons("President", "Vote")[0]);
    await waitSeconds(2);
    unmount();
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith("Your vote was not counted", {
      description: expect.stringContaining("before the countdown ended"),
    });
    await waitSeconds(10);
    expect(sentVotes).toEqual([]);
    expect(isAnyVotePending(store.getState())).toBe(false);
  });
});
