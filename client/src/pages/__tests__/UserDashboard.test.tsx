import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userAuthReducer, {
  userAuthenticated,
} from "features/auth/userAuthSlice";
import type {
  DashboardElection,
  DashboardResponse,
} from "features/dashboard/types/dashboardTypes";
import { useAxios } from "hooks/useAxios";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { vi } from "vitest";

import UserDashboard from "../UserDashboard";

vi.mock("hooks/useAxios");

const HOUR = 3600000;
const election = (
  name: string,
  start: number,
  end: number,
): DashboardElection => ({
  electionId: name,
  name,
  organizationName: "Student Union",
  shortLink: `${name}-link`,
  startDate: new Date(Date.now() + start * HOUR).toISOString(),
  endDate: new Date(Date.now() + end * HOUR).toISOString(),
  contestantCount: 2,
});

const dashboard: DashboardResponse = {
  user: {
    username: "ada",
    firstname: "Ada",
    lastname: "Obi",
    email: "ada@example.com",
    role: "user",
  },
  canManageElections: false,
  elections: {
    active: [election("execs", -1, 49)],
    upcoming: [],
    concluded: [election("reps", -9, -8), election("captains", -5, -4)],
  },
};

const triggerRequest = vi.fn();

const Location = () => {
  const { pathname, state } = useLocation();
  return <p>{`${pathname} ${JSON.stringify(state)}`}</p>;
};

const renderDashboard = ({
  role = "user",
  response = null,
  error = null,
}: {
  role?: "user" | "admin" | null;
  response?: DashboardResponse | null;
  error?: { message: string } | null;
}) => {
  vi.mocked(useAxios).mockReturnValue({
    response,
    error,
    triggerRequest,
    clearError: vi.fn(),
  });
  const store = configureStore({ reducer: { userAuth: userAuthReducer } });
  if (role) store.dispatch(userAuthenticated({ role }));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/dashboard"]} useTransitions={false}>
        <Routes>
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="*" element={<Location />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

const card = (name: string) => within(screen.getByRole("region", { name }));

describe("UserDashboard", () => {
  beforeEach(() => vi.clearAllMocks());

  it("sends signed-out users to sign in and remembers the dashboard", () => {
    renderDashboard({ role: null });
    expect(
      screen.getByText('/signin {"from":"/dashboard"}'),
    ).toBeInTheDocument();
    expect(triggerRequest).not.toHaveBeenCalled();
  });

  it("sends admins to the admin page", () => {
    renderDashboard({ role: "admin" });
    expect(screen.getByText("/admin null")).toBeInTheDocument();
    expect(triggerRequest).not.toHaveBeenCalled();
  });

  it("requests the dashboard and shows a loader", () => {
    renderDashboard({});
    expect(triggerRequest).toHaveBeenCalledWith({
      params: { method: "GET", url: "/api/v1/dashboard" },
    });
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("offers a retry and a new sign-in when loading fails", () => {
    renderDashboard({ error: { message: "Network Error" } });
    expect(screen.getByRole("alert")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(triggerRequest).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole("button", { name: "Sign in again" }));
    expect(
      screen.getByText('/signin {"from":"/dashboard"}'),
    ).toBeInTheDocument();
  });

  it("shows the user's details, stats and active elections", () => {
    renderDashboard({ response: dashboard });

    expect(
      screen.getByRole("heading", { name: "Welcome back, Ada" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ada Obi")).toBeInTheDocument();
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "VoteNow" })).toBeInTheDocument();
    expect(card("Active Elections").getByText("1")).toBeInTheDocument();
    expect(card("Election Results").getByText("2")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /execs/ })).toHaveAttribute(
      "href",
      "/execs-link/vote",
    );
  });

  it("shows 0 and hides the View button for an empty stat", () => {
    renderDashboard({ response: dashboard });

    const upcoming = card("Upcoming Elections");
    expect(upcoming.getByText("0")).toBeInTheDocument();
    expect(upcoming.queryByRole("button")).not.toBeInTheDocument();
  });

  it.each([
    ["results", "View election results"],
    ["statistics", "View election statistics"],
  ])("lists links to %s and closes the list again", (page, label) => {
    renderDashboard({ response: dashboard });

    fireEvent.click(screen.getByRole("button", { name: label }));
    expect(screen.getByRole("link", { name: /reps/ })).toHaveAttribute(
      "href",
      `/reps-link/${page}`,
    );
    expect(
      screen.queryByRole("link", { name: /execs/ }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close list" }));
    expect(
      screen.queryByRole("link", { name: /reps/ }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ["active", "Profiles", "/contestants"],
    ["upcoming", "Profiles", "/contestants"],
    ["concluded", "Profiles", "/contestants"],
    ["active", "Manifestos", "/manifestos"],
    ["upcoming", "Manifestos", "/manifestos"],
    ["concluded", "Manifestos", "/manifestos"],
  ])(
    "with an election that is %s, leads to the contestants' %s",
    (status, name, address) => {
      const none = { active: [], upcoming: [], concluded: [] };
      const elections = { ...none, [status]: [election("execs", 1, 2)] };
      renderDashboard({ response: { ...dashboard, elections } });
      fireEvent.click(
        screen.getByRole("link", { name: `View Contestants ${name}` }),
      );
      expect(screen.getByText(`${address} null`)).toBeInTheDocument();
    },
  );

  it("doesn't mention contestants when there are no elections", () => {
    const elections = { active: [], upcoming: [], concluded: [] };
    renderDashboard({ response: { ...dashboard, elections } });
    expect(
      screen.queryByRole("link", { name: /^View Contestants/ }),
    ).not.toBeInTheDocument();
  });

  it("shows Manage Elections to users who can manage them", () => {
    renderDashboard({ response: { ...dashboard, canManageElections: true } });

    expect(
      screen.getByRole("link", { name: "Manage Elections" }),
    ).toHaveAttribute("href", "/election-manager-dashboard");
    expect(
      screen.queryByRole("button", { name: "Book a demo" }),
    ).not.toBeInTheDocument();
  });

  it("shows the promotion to everyone else", () => {
    renderDashboard({ response: dashboard });

    expect(
      screen.getByRole("button", { name: "Book a demo" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "See pricing" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Manage Elections" }),
    ).not.toBeInTheDocument();
  });

  it("goes to the home page, not sign in, after signing out", async () => {
    const loadPage = vi.fn();
    vi.stubGlobal("location", { replace: loadPage });
    renderDashboard({ response: dashboard });

    fireEvent.click(screen.getByRole("button", { name: "Sign Out" }));

    await waitFor(() => expect(loadPage).toHaveBeenCalledWith("/"));
    expect(screen.queryByText(/signin/)).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
