import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, within } from "@testing-library/react";
import axios, { type InternalAxiosRequestConfig } from "axios";
import userAuthReducer, {
  userAuthenticated,
} from "features/auth/userAuthSlice";
import type { ListedContestant } from "features/contestants/types/electionContestantsTypes";
import type { DashboardElection } from "features/dashboard/types/dashboardTypes";
import electionReducer from "features/election/electionSlice";
import ElectionContestantsLayout from "layout/ElectionContestantsLayout";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import ContestantManifesto from "../ContestantManifesto";
import ContestantProfile from "../ContestantProfile";
import ContestantsElections from "../ContestantsElections";
import ElectionContestants from "../ElectionContestants";
import ElectionManifestos from "../ElectionManifestos";
import ManifestosElections from "../ManifestosElections";

const HOUR = 3600000;
const originalAdapter = axios.defaults.adapter;

const createElection = (
  name: string,
  shortLink: string,
  contestantCount: number,
): DashboardElection => ({
  electionId: `election-${shortLink}`,
  name,
  organizationName: "Student Union",
  shortLink,
  startDate: new Date(Date.now() - HOUR).toISOString(),
  endDate: new Date(Date.now() + HOUR).toISOString(),
  contestantCount,
});

const createContestant = (
  firstname: string,
  position: string,
  picture = "",
): ListedContestant => ({
  contestant_id: firstname.toLowerCase(),
  firstname,
  surname: "Obi",
  position,
  picture,
});

/** Stands in for the server. A reply can be an error, with its status and code. */
let replies: Record<string, unknown>;
let requests: string[];

const refuse = (status: number, code?: string) => ({
  status,
  error: { message: "Something went wrong", code },
});

const adapter = async (config: InternalAxiosRequestConfig) => {
  const url = (config.url ?? "").replace("/api/v1", "");
  requests.push(`${url} ${JSON.stringify(config.params ?? {})}`);
  const data = replies[url];
  if (!data) throw new Error(`Unexpected request: ${url}`);
  const { status, error } = data as ReturnType<typeof refuse>;
  if (error) {
    const response = { status, data: { error } };
    throw Object.assign(new Error("Failed"), { config, response });
  }
  return { status: 200, data, statusText: "", headers: {}, config };
};

const Address = () => {
  const { pathname, state } = useLocation();
  return <p>{`${pathname} ${JSON.stringify(state)}`}</p>;
};

const open = (address: string, role: "user" | null = "user") => {
  const store = configureStore({
    reducer: { userAuth: userAuthReducer, election: electionReducer },
  });
  if (role) store.dispatch(userAuthenticated({ role }));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[address]} useTransitions={false}>
        <Routes>
          <Route path="/contestants" element={<ContestantsElections />} />
          <Route
            path="/:shortLink/contestants"
            element={<ElectionContestantsLayout />}
          >
            <Route index element={<ElectionContestants />} />
            <Route path=":contestantId" element={<ContestantProfile />} />
          </Route>
          <Route path="/manifestos" element={<ManifestosElections />} />
          <Route
            path="/:shortLink/manifestos"
            element={<ElectionContestantsLayout />}
          >
            <Route index element={<ElectionManifestos />} />
            <Route path=":contestantId" element={<ContestantManifesto />} />
          </Route>
          <Route path="*" element={<Address />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

const link = (name: string) => screen.findByRole("link", { name });

const search = (name: string) =>
  fireEvent.change(screen.getByLabelText("Search elections by name"), {
    target: { value: name },
  });

const listedElections = () =>
  screen
    .getAllByRole("heading", { level: 2 })
    .map(({ textContent }) => textContent);

describe("contestants' profiles and manifestos", () => {
  beforeEach(() => {
    requests = [];
    replies = {
      "/dashboard": {
        user: {},
        canManageElections: false,
        elections: {
          active: [createElection("Executive Council", "exec1234", 3)],
          upcoming: [createElection("Sports Captains", "sport123", 1)],
          concluded: [createElection("Class Reps", "class123", 0)],
        },
      },
      "/election/short-link/exec1234": {
        election_id: "election-exec1234",
        name: "Executive Council",
        signInMethod: "email",
      },
      "/election/contestants": {
        organizationName: "Student Union",
        startDate: new Date(Date.now() - HOUR).toISOString(),
        endDate: new Date(Date.now() + HOUR).toISOString(),
        ballot: [
          {
            position: "President",
            contestants: [
              createContestant("Ada", "President", "https://pics.test/ada.jpg"),
              createContestant("Ben", "President"),
            ],
          },
          {
            position: "Treasurer",
            contestants: [createContestant("Cyn", "Treasurer")],
          },
        ],
      },
      "/election/contestants/ada/profile": {
        profile: "<h3>Education</h3><p>BSc Economics</p>",
      },
      "/election/contestants/ben/profile": { profile: "" },
      "/election/contestants/cyn/profile": { profile: "" },
      "/election/contestants/ada/manifesto": {
        manifesto: "<h3>Welfare</h3><p>Free lunch</p>",
      },
      "/election/contestants/ben/manifesto": { manifesto: "" },
    };
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("leads from the user's elections to a contestant's profile", async () => {
    open("/contestants");
    fireEvent.click(await link("View Profiles for Executive Council"));

    const president = within(
      await screen.findByRole("region", { name: "President" }),
    );
    expect(president.getByText("2 contestants")).toBeInTheDocument();
    expect(
      president.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["Ada Obi", "Ben Obi"]);
    expect(
      within(screen.getByRole("region", { name: "Treasurer" })).getByRole(
        "heading",
        { name: "Cyn Obi" },
      ),
    ).toBeInTheDocument();
    expect(await link("All elections")).toHaveAttribute("href", "/contestants");

    fireEvent.click(await link("View Profile of Ada Obi"));
    expect(
      screen.getByRole("heading", { level: 1, name: "Ada Obi" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("President")[0]).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Education" }),
    ).toBeInTheDocument();
    expect(
      requests.filter((request) => request.startsWith("/election/contestants")),
    ).toEqual([
      '/election/contestants {"electionId":"election-exec1234"}',
      '/election/contestants/ada/profile {"electionId":"election-exec1234"}',
    ]);
  });

  it("leads from the user's elections to a contestant's manifesto in the same way", async () => {
    open("/manifestos");
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Contestants Manifestos",
      }),
    ).toBeInTheDocument();
    fireEvent.click(await link("View Manifestos for Executive Council"));
    expect(await link("All elections")).toHaveAttribute("href", "/manifestos");

    fireEvent.click(await link("Read Manifesto of Ada Obi"));
    expect(
      screen.getByRole("heading", { level: 1, name: "Ada Obi" }),
    ).toBeInTheDocument();
    const manifesto = within(screen.getByRole("region", { name: "Manifesto" }));
    expect(
      await manifesto.findByRole("heading", { name: "Welfare" }),
    ).toBeInTheDocument();
    expect(manifesto.getByText("Free lunch")).toBeInTheDocument();
    expect(await link("All contestants")).toHaveAttribute(
      "href",
      "/exec1234/manifestos",
    );

    fireEvent.click(await link("Ben Obi"));
    expect(
      await screen.findByText("No Manifesto Information for this contestant."),
    ).toBeInTheDocument();
    expect(requests.filter((request) => request.includes("/profile"))).toEqual(
      [],
    );
  });

  it("lists every election of the user, and searches them by name", async () => {
    open("/contestants");
    await link("View Profiles for Executive Council");
    expect(listedElections()).toEqual([
      "Executive Council",
      "Sports Captains",
      "Class Reps",
    ]);
    expect(screen.getByText(/3 contestants/)).toBeInTheDocument();
    expect(screen.getByText(/1 contestant$/)).toBeInTheDocument();
    expect(screen.getByText(/no contestants yet/)).toBeInTheDocument();

    search(" CAPTAINS ");
    expect(listedElections()).toEqual(["Sports Captains"]);
    search("Chess");
    expect(screen.getByRole("status")).toHaveTextContent(
      "No election matches your search.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Show all elections" }));
    expect(listedElections()).toHaveLength(3);
  });

  it("shows the year of dates that aren't in this one", async () => {
    const year = new Date().getFullYear();
    const past = createElection("Old Council", "old12345", 2);
    const now = createElection("New Council", "new12345", 2);
    past.endDate = new Date(year - 1, 5, 9).toISOString();
    now.endDate = new Date(year, 5, 9).toISOString();
    replies["/dashboard"] = {
      elections: { active: [now], upcoming: [], concluded: [past] },
    };
    open("/contestants");
    expect(await screen.findByText(`${year - 1}`)).toBeInTheDocument();
    expect(screen.queryByText(`${year}`)).not.toBeInTheDocument();
    expect(screen.getAllByText("Jun 9")).toHaveLength(2);
  });

  it("says when the user has no elections, without a search", async () => {
    replies["/dashboard"] = {
      elections: { active: [], upcoming: [], concluded: [] },
    };
    open("/contestants");
    expect(
      await screen.findByText(/You have no elections yet/),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Search elections by name"),
    ).not.toBeInTheDocument();
  });

  it("still shows a contestant who has no profile", async () => {
    open("/exec1234/contestants/ben");
    expect(
      await screen.findByText("No Profile Information for this contestant."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Ben Obi" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("President")[0]).toBeInTheDocument();
  });

  it("leads to the others who contest for the same position", async () => {
    open("/exec1234/contestants/ada");
    await screen.findByText("BSc Economics");
    const others = within(
      screen.getByRole("region", { name: "Also contesting for President" }),
    );
    expect(others.getAllByRole("link").map((l) => l.textContent)).toEqual([
      "Ben Obi",
    ]);

    fireEvent.click(others.getByRole("link", { name: "Ben Obi" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Ben Obi" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("BSc Economics")).not.toBeInTheDocument();
    expect(
      await screen.findByText("No Profile Information for this contestant."),
    ).toBeInTheDocument();
  });

  it("leaves out the others when nobody else wants the position", async () => {
    open("/exec1234/contestants/cyn");
    await screen.findByText("No Profile Information for this contestant.");
    expect(screen.queryByText(/Also contesting for/)).not.toBeInTheDocument();
  });

  it("says when the contestant isn't in the election", async () => {
    open("/exec1234/contestants/zoe");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This contestant is not in Executive Council.",
    );
  });

  it("says when an election has no contestants yet", async () => {
    replies["/election/contestants"] = {
      organizationName: "",
      startDate: null,
      endDate: null,
      ballot: [],
    };
    open("/exec1234/contestants");
    expect(
      await screen.findByText(/This election has no contestants yet/),
    ).toBeInTheDocument();
    expect(screen.getByText("Voting has no dates yet.")).toBeInTheDocument();
  });

  it.each([
    ["profile", "contestants"],
    ["manifesto", "manifestos"],
  ])(
    "can load a %s again after it failed, with the contestant still there",
    async (topic, path) => {
      const url = `/election/contestants/ada/${topic}`;
      replies[url] = refuse(500);
      open(`/exec1234/${path}/ada`);
      expect(await screen.findByRole("alert")).toHaveTextContent(
        `We couldn't load this ${topic}.`,
      );
      expect(
        screen.getByRole("heading", { level: 1, name: "Ada Obi" }),
      ).toBeInTheDocument();

      replies[url] = { [topic]: "<p>Now it loads</p>" };
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(await screen.findByText("Now it loads")).toBeInTheDocument();
    },
  );

  it.each([
    ["/contestants", "/dashboard"],
    ["/exec1234/contestants", "/election/contestants"],
  ])("offers to load %s again when it failed", async (address, url) => {
    replies[url] = refuse(500);
    open(address);
    const retry = await screen.findByRole("button", { name: /try again/i });
    const before = requests.length;
    fireEvent.click(retry);
    expect(requests.length).toBeGreaterThan(before);
  });

  it.each([
    "/contestants",
    "/exec1234/contestants/ada",
    "/manifestos",
    "/exec1234/manifestos/ada",
  ])("asks people to sign in for %s, and brings them back", async (address) => {
    open(address, null);
    expect(
      await screen.findByText(`/signin {"from":"${address}"}`),
    ).toBeInTheDocument();
  });

  it("sends people away who can't vote in the election", async () => {
    replies["/election/contestants"] = refuse(403, "NOT_A_VOTER");
    open("/exec1234/contestants");
    expect(await screen.findByText(/^\/not-authorized/)).toBeInTheDocument();
  });
});
