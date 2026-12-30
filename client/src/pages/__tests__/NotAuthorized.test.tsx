import { fireEvent, render, screen } from "@testing-library/react";
import axios, { type AxiosRequestConfig } from "axios";
import { userAuth, userAuthenticated } from "features/auth/userAuthSlice";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import ElectionStatistics from "../ElectionStatistics";
import NotAuthorized from "../NotAuthorized";
import Results from "../Results";
import VotingProcess from "../VotingProcess";

import { store } from "@/app/rootReducer";

const HOUR = 3600000;
const originalAdapter = axios.defaults.adapter;
let requests: string[];
let closesIn: number;

/** Stands in for a server where the user isn't on the election's voter list. */
const adapter = async (config: AxiosRequestConfig) => {
  const route = `${config.method} ${config.url?.replace(/\?.*/, "")}`;
  requests.push(route);
  const answers: Record<string, object> = {
    "get /api/v1/election/short-link/Ab3dE6gH": {
      election_id: "election-1",
      name: "Executive Election",
      signInMethod: "email",
    },
    "get /api/v1/timer/status": {
      startDate: Date.now() - 2 * HOUR,
      endDate: Date.now() + closesIn,
    },
    "post /api/v1/auth/signout": {},
  };
  if (!answers[route]) {
    const error = { message: "Not listed", code: "NOT_A_VOTER" };
    const response = { status: 403, data: { error } };
    throw Object.assign(new Error("Failed"), { config, response });
  }
  const data = answers[route];
  return { status: 200, data, statusText: "", headers: {}, config };
};

const SignIn = () => <p>Sign in, then go to {useLocation().state?.from}</p>;

const open = (address: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[address]}>
        <Routes>
          <Route path="/:shortLink/vote" element={<VotingProcess />} />
          <Route path="/:shortLink/results" element={<Results />} />
          <Route
            path="/:shortLink/statistics"
            element={<ElectionStatistics />}
          />
          <Route path="/not-authorized" element={<NotAuthorized />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/dashboard" element={<p>Dashboard</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

const heading = "You are not authorized to access this election";
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

describe("NotAuthorized", () => {
  beforeEach(() => {
    requests = [];
    closesIn = HOUR;
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
    store.dispatch(userAuthenticated({ role: "user" }));
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it.each([
    ["voting page", "vote", HOUR],
    ["results before they are out", "results", HOUR],
    ["results", "results", -HOUR],
    ["statistics", "statistics", -HOUR],
  ])(
    "replaces the %s for people who are not on the list",
    async (_, page, closes) => {
      closesIn = closes;
      open(`/Ab3dE6gH/${page}`);
      expect(
        await screen.findByRole("heading", { name: heading }),
      ).toBeInTheDocument();
      expect(screen.getByText("Executive Election")).toBeInTheDocument();
      expect(userAuth(store.getState())).toBe(true);
    },
  );

  it("leads to the dashboard", async () => {
    open("/Ab3dE6gH/vote");
    await screen.findByRole("heading", { name: heading });
    click("Go to your dashboard");
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });

  it.each(["/Ab3dE6gH/vote", "/Ab3dE6gH/results"])(
    "lets people sign in with another account and come back to %s",
    async (address) => {
      open(address);
      await screen.findByRole("heading", { name: heading });
      click("Use another account");
      expect(
        await screen.findByText(`Sign in, then go to ${address}`),
      ).toBeInTheDocument();
      expect(requests).toContain("post /api/v1/auth/signout");
      expect(userAuth(store.getState())).toBe(false);
    },
  );

  it("also makes sense when it is opened directly", () => {
    open("/not-authorized");
    expect(screen.getByText(/^This election is only open/)).toBeInTheDocument();
  });
});
