import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axios, { type AxiosRequestConfig } from "axios";
import { userAuth, userAuthenticated } from "features/auth/userAuthSlice";
import ElectionContestantsLayout from "layout/ElectionContestantsLayout";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { vi } from "vitest";

import ContestantManifesto from "../ContestantManifesto";
import ContestantProfile from "../ContestantProfile";
import ElectionContestants from "../ElectionContestants";
import ElectionManifestos from "../ElectionManifestos";
import ElectionStatistics from "../ElectionStatistics";
import Results from "../Results";
import VotingProcess from "../VotingProcess";

import { store } from "@/app/rootReducer";

vi.mock("react-tsparticles", () => ({ default: () => null }));

const HOUR = 3600000;
const originalAdapter = axios.defaults.adapter;

/** Stands in for the server and the session cookie on this device. */
let server: {
  session: string | null;
  voted: Set<string>;
  keys: Record<string, string>;
  hasEnded: boolean;
  /** Whether voting has yet to open. It counts down to that. */
  isUpcoming: boolean;
  /** Whether the account on this device, if any, manages the election. */
  isManager: boolean;
  /** How long votes can be cancelled for, if at all. */
  countdownSeconds: number | null;
  requests: string[];
};

const getBallot = (voterId: string) => [
  {
    position: "President",
    positionVotes: server.voted.has(voterId) ? [`ballot-${voterId}`] : [],
    contestants: ["Chidi", "Halima"].map((firstname) => ({
      contestant_id: firstname,
      firstname,
      surname: "Eze",
      picture: "",
      votes: [],
    })),
  },
];

const handle = (route: string, body: Record<string, string>) => {
  const { session } = server;
  switch (route) {
    case "get /api/v1/election/short-link/Ab3dE6gH":
      return {
        election_id: "election-1",
        name: "Executive Election",
        signInMethod: "voter_key",
      };
    case "get /api/v1/timer/status":
      return {
        startDate: Date.now() + (server.isUpcoming ? HOUR : -2 * HOUR),
        endDate: Date.now() + (server.hasEnded ? -HOUR : 2 * HOUR),
      };
    case "get /api/v1/voter/session":
      return { isSignedIn: session !== null };
    case "post /api/v1/voter/signin":
      if (server.keys[body.voterId] !== body.key) return null;
      server.session = body.voterId;
      return {};
    case "post /api/v1/voter/signout":
      server.session = null;
      return {};
    case "get /api/v1/election/details":
      if (!session && !server.isManager) return null;
      return {
        electionData: getBallot(session as string),
        votesShown: server.hasEnded,
        voteCountdownSeconds: server.countdownSeconds,
        userId: `ballot-${session}`,
        username: `voter ${session}`,
        role: "user",
      };
    case "get /api/v1/election/statistics":
      if (!session) return null;
      return {
        electionData: getBallot(session),
        votesShown: true,
        voting: {
          permittedCount: 2,
          opensAt: new Date(Date.now() - 2 * HOUR).toISOString(),
          closesAt: new Date(Date.now() - HOUR).toISOString(),
          firstVoteAt: null,
          halfVotedAt: null,
          lastVoteAt: null,
          periods: [],
        },
      };
    case "get /api/v1/election/contestants":
      if (!session && !server.isManager) return null;
      return {
        organizationName: "Student Union",
        startDate: null,
        endDate: null,
        ballot: [
          {
            position: "President",
            contestants: [
              {
                contestant_id: "Chidi",
                firstname: "Chidi",
                surname: "Eze",
                position: "President",
                picture: "",
              },
            ],
          },
        ],
      };
    case "get /api/v1/election/contestants/Chidi/profile":
      return session ? { profile: "<p>BSc Economics</p>" } : null;
    case "get /api/v1/election/contestants/Chidi/manifesto":
      return session ? { manifesto: "<p>Free lunch</p>" } : null;
    case "post /api/v1/election/vote":
      if (!session) return null;
      server.voted.add(session);
      return {
        positionVotes: [`ballot-${session}`],
        contestantVotes: [],
        votesShown: false,
      };
    default:
      throw new Error(`Unexpected request: ${route}`);
  }
};

const adapter = async (config: AxiosRequestConfig) => {
  const route = `${config.method} ${config.url?.replace(/\?.*/, "")}`;
  server.requests.push(route);
  const data = handle(route, config.data ? JSON.parse(config.data) : {});
  if (!data) {
    const response = {
      status: route.endsWith("signin") ? 401 : 403,
      data: /details|contestants$/.test(route)
        ? { error: { message: "Needs a key", code: "NOT_A_VOTER" } }
        : { error: { message: "Wrong Voter ID or Key" } },
    };
    throw Object.assign(new Error("Failed"), { config, response });
  }
  return { status: 200, data, statusText: "", headers: {}, config };
};

const Address = () => {
  const { pathname, hash } = useLocation();
  return <p data-testid="address">{pathname + hash}</p>;
};

const open = (address: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[address]}>
        <Address />
        <Routes>
          <Route path="/:shortLink/vote" element={<VotingProcess />} />
          <Route path="/:shortLink/results" element={<Results />} />
          <Route
            path="/:shortLink/statistics"
            element={<ElectionStatistics />}
          />
          <Route
            path="/:shortLink/contestants"
            element={<ElectionContestantsLayout />}
          >
            <Route index element={<ElectionContestants />} />
            <Route path=":contestantId" element={<ContestantProfile />} />
          </Route>
          <Route
            path="/:shortLink/manifestos"
            element={<ElectionContestantsLayout />}
          >
            <Route index element={<ElectionManifestos />} />
            <Route path=":contestantId" element={<ContestantManifesto />} />
          </Route>
          <Route path="/signin" element={<p>Account sign-in</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

const click = async (name: string) =>
  fireEvent.click(await screen.findByRole("button", { name }));

const type = async (label: string, value: string) =>
  fireEvent.change(await screen.findByLabelText(label), { target: { value } });

describe("voting with a Voter ID and Key", () => {
  beforeEach(() => {
    server = {
      session: null,
      voted: new Set(),
      keys: { "48217730": "K7PM9QXT", "55512345": "ABCD2345" },
      hasEnded: false,
      isUpcoming: false,
      isManager: false,
      countdownSeconds: null,
      requests: [],
    };
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("takes one tap to continue from a personal link, which leaves the address bar", async () => {
    open("/Ab3dE6gH/vote#48217730-K7PM9QXT");
    expect(await screen.findByLabelText("Voter ID")).toHaveValue("48217730");
    expect(screen.getByLabelText("Voter Key")).toHaveValue("K7PM9QXT");
    await waitFor(() =>
      expect(screen.getByTestId("address")).toHaveTextContent(
        /^\/Ab3dE6gH\/vote$/,
      ),
    );
    await click("Continue");
    expect(await screen.findAllByRole("button", { name: "Vote" })).toHaveLength(
      2,
    );
  });

  it("votes, hides the choice, and makes room for the next voter", async () => {
    server.session = "48217730";
    open("/Ab3dE6gH/vote");
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Vote" }))[0],
    );
    expect(
      await screen.findAllByRole("button", { name: "You have voted" }),
    ).toHaveLength(2);

    await click("Finish");
    expect(
      await screen.findByText(/You have finished and can close this page/),
    ).toBeInTheDocument();
    expect(server.session).toBeNull();

    await type("Voter ID", "55512345");
    await type("Voter Key", "ABCD2345");
    await click("Continue");
    expect(await screen.findAllByRole("button", { name: "Vote" })).toHaveLength(
      2,
    );
  });

  it("can't be finished while a vote is counting down, as it would be lost", async () => {
    server.session = "48217730";
    server.countdownSeconds = 30;
    open("/Ab3dE6gH/vote");
    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Vote" }))[0],
    );
    expect(screen.getByRole("button", { name: "Finish" })).toBeDisabled();
    await click("Click to Cancel (30)");
    expect(screen.getByRole("button", { name: "Finish" })).toBeEnabled();
    expect(server.voted.size).toBe(0);
  });

  it("asks again when another voter's link is opened on the same device", async () => {
    server.session = "48217730";
    server.voted.add("48217730");
    open("/Ab3dE6gH/vote#55512345-ABCD2345");
    await click("Continue");
    expect(await screen.findAllByRole("button", { name: "Vote" })).toHaveLength(
      2,
    );
    expect(server.session).toBe("55512345");
  });

  it("says when a code is wrong, without trying to renew an account's session", async () => {
    open("/Ab3dE6gH/vote");
    expect(
      await screen.findByRole("button", { name: "Continue" }),
    ).toBeDisabled();
    await type("Voter ID", "48217730");
    await type("Voter Key", "WRONGKEY");
    await click("Continue");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Wrong Voter ID or Key",
    );
    await type("Voter Key", "K7PM");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(server.requests).not.toContain("post /api/v1/token/refresh");
  });

  it("goes back to the form when the session ended before voting", async () => {
    server.session = "48217730";
    open("/Ab3dE6gH/vote");
    const [voteButton] = await screen.findAllByRole("button", { name: "Vote" });
    server.session = null;
    fireEvent.click(voteButton);
    expect(await screen.findByLabelText("Voter ID")).toBeInTheDocument();
  });

  it("shows the results to voters with a key once voting has closed", async () => {
    server.hasEnded = true;
    open("/Ab3dE6gH/results");
    await type("Voter ID", "48217730");
    await type("Voter Key", "K7PM9QXT");
    await click("Continue");
    await waitFor(() =>
      expect(server.requests).toContain("get /api/v1/election/details"),
    );
    expect(await screen.findByText(/Chidi/)).toBeInTheDocument();
  });

  it("shows the statistics to voters with a key, from their own request", async () => {
    server.hasEnded = true;
    server.session = "48217730";
    open("/Ab3dE6gH/statistics");
    expect(
      await screen.findByRole("heading", { name: "Election Statistics" }),
    ).toBeInTheDocument();
    expect(server.requests).not.toContain("get /api/v1/election/details");
  });

  it.each([
    ["results", false],
    ["statistics", false],
    ["contestants", false],
    ["vote", true],
  ])(
    "asks for a key on the %s page, as the whole page: %s",
    async (page, isFullPage) => {
      open(`/Ab3dE6gH/${page}`);
      await screen.findByLabelText("Voter ID");
      const { classList } = screen.getByTestId("authframe-outer");
      expect(classList.contains("mnh-100vh")).toBe(isFullPage);
    },
  );

  it.each([
    ["Profiles", "View Profile", "BSc Economics"],
    ["Manifestos", "Read Manifesto", "Free lunch"],
  ])(
    "shows the contestants' %s before voting opens, from the countdown and with the same link",
    async (name, action, text) => {
      server.isUpcoming = true;
      const { unmount } = open("/Ab3dE6gH/vote#48217730-K7PM9QXT");
      const address = (
        await screen.findByRole("link", {
          name: `View Contestants ${name} (opens in a new tab)`,
        })
      ).getAttribute("href") as string;
      unmount();

      open(address);
      expect(await screen.findByLabelText("Voter ID")).toHaveValue("48217730");
      await click("Continue");
      fireEvent.click(
        await screen.findByRole("link", { name: `${action} of Chidi Eze` }),
      );
      expect(await screen.findByText(text)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("link", { name: "All contestants" }));
      expect(
        screen.getByRole("link", { name: "Back to the election" }),
      ).toHaveAttribute("href", "/Ab3dE6gH/vote");
    },
  );

  it("opens a contestant's manifesto from the voting page", async () => {
    server.session = "48217730";
    const { unmount } = open("/Ab3dE6gH/vote");
    const address = (
      await screen.findByRole("link", { name: /^Read Manifesto of Chidi Eze/ })
    ).getAttribute("href") as string;
    unmount();

    // It is in a new tab, which uses the same session
    open(address);
    expect(await screen.findByText("Free lunch")).toBeInTheDocument();
  });

  it("asks people with an account for a key too before it shows the results", async () => {
    store.dispatch(userAuthenticated({ role: "user" }));
    server.hasEnded = true;
    open("/Ab3dE6gH/results");
    await type("Voter ID", "48217730");
    expect(screen.queryByText(/Chidi/)).not.toBeInTheDocument();
    await type("Voter Key", "K7PM9QXT");
    await click("Continue");
    expect(await screen.findByText(/Chidi/)).toBeInTheDocument();
    expect(userAuth(store.getState())).toBe(true);
  });

  it("asks people with an account for a key too before it shows the contestants", async () => {
    store.dispatch(userAuthenticated({ role: "user" }));
    open("/Ab3dE6gH/contestants");
    await type("Voter ID", "48217730");
    expect(screen.queryByText(/Chidi/)).not.toBeInTheDocument();
    await type("Voter Key", "K7PM9QXT");
    await click("Continue");
    expect(await screen.findByText(/Chidi/)).toBeInTheDocument();
  });

  it("shows the results to the election's managers without asking for a key", async () => {
    store.dispatch(userAuthenticated({ role: "user" }));
    server.hasEnded = true;
    server.isManager = true;
    open("/Ab3dE6gH/results");
    expect(await screen.findByText(/Chidi/)).toBeInTheDocument();
    expect(server.requests).not.toContain("get /api/v1/voter/session");
  });
});
