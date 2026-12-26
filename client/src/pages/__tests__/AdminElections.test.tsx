import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import axios, { type AxiosRequestConfig } from "axios";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "sonner";
import { vi } from "vitest";
import type { ManagedElection } from "features/admin/types/managedElectionTypes";
import userAuthReducer, {
  userAuthenticated,
} from "features/auth/userAuthSlice";
import AdminElections from "../AdminElections";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const LIST_URL = "/api/v1/admin/elections";
let elections: ManagedElection[];
let canDelete: boolean;
let requests: string[];
const originalAdapter = axios.defaults.adapter;

/** Stands in for the server, keeping its own list of elections. */
const adapter = async (config: AxiosRequestConfig) => {
  const { method, url, params } = config;
  const body = config.data ? JSON.parse(config.data) : undefined;
  requests.push(`${method} ${url} ${params?.name ?? body?.electionId ?? ""}`);
  const reply = (status: number, data: unknown) => ({
    status,
    data,
    statusText: "",
    headers: {},
    config,
  });
  if (method === "get") {
    const found = elections.filter(({ name }) =>
      name.toLowerCase().includes(params.name.toLowerCase()),
    );
    return reply(200, { elections: found, total: found.length });
  }
  if (!canDelete) {
    const response = reply(500, { error: { message: "Database is down" } });
    throw Object.assign(new Error("Failed"), { config, response });
  }
  const deletedCount = elections.length;
  elections = elections.filter(
    ({ electionId }) => url !== LIST_URL && electionId !== body.electionId,
  );
  return reply(200, { deletedCount });
};

const renderPage = (role = "admin") => {
  const store = configureStore({ reducer: { userAuth: userAuthReducer } });
  store.dispatch(userAuthenticated({ role }));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/admin/elections"]}>
        <Routes>
          <Route path="/admin/elections" element={<AdminElections />} />
          <Route path="/" element={<p>Home</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

const click = async (name: string) =>
  fireEvent.click(await screen.findByRole("button", { name }));

const answer = async (name: string) =>
  fireEvent.click(
    within(await screen.findByRole("alertdialog")).getByRole("button", {
      name,
    }),
  );

describe("AdminElections", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requests = [];
    canDelete = true;
    elections = [
      {
        electionId: "e1",
        name: "Captain Election",
        organizationName: "Youth Club",
        status: "active_election_ended",
      },
      {
        electionId: "e2",
        name: "Executive Election",
        organizationName: "Student Union",
        status: "active_election_live",
      },
    ];
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("sends people who aren't admins away", () => {
    renderPage("user");
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(requests).toEqual([]);
  });

  it("lists all elections, then only those found by name", async () => {
    renderPage();
    expect(await screen.findByText("Showing 2 of 2")).toBeInTheDocument();
    expect(screen.getByText("Youth Club")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Election name"), {
      target: { value: " exec " },
    });
    await click("Search");

    expect(await screen.findByText("Showing 1 of 1")).toBeInTheDocument();
    expect(screen.queryByText("Captain Election")).not.toBeInTheDocument();
  });

  it("deletes the picked election once the admin confirms", async () => {
    renderPage();
    await click("Delete Executive Election");
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(
      "Are you sure you want to delete Executive Election? This cannot be undone!",
    );
    await answer("Delete election");

    expect(await screen.findByText("Showing 1 of 1")).toBeInTheDocument();
    expect(requests).toContain("delete /api/v1/election/delete e2");
    expect(toast.success).toHaveBeenCalledWith(
      "Executive Election was deleted",
    );
  });

  it("warns before deleting all elections, and keeps them on Cancel", async () => {
    renderPage();
    await screen.findByText("Showing 2 of 2");
    await click("Delete all elections");
    expect(await screen.findByRole("alertdialog")).toHaveAccessibleName(
      "Are you sure you want to delete all elections? This cannot be undone!",
    );
    await answer("Cancel");
    await waitFor(() =>
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument(),
    );
    expect(requests).toEqual([`get ${LIST_URL} `]);

    await click("Delete all elections");
    await answer("Delete all elections");
    expect(
      await screen.findByText("There are no elections."),
    ).toBeInTheDocument();
    expect(requests).toContain(`delete ${LIST_URL} `);
  });

  it("says why nothing was deleted", async () => {
    canDelete = false;
    renderPage();
    await click("Delete Captain Election");
    await answer("Delete election");

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Nothing was deleted", {
        description: "Database is down",
      }),
    );
    expect(screen.getByText("Captain Election")).toBeInTheDocument();
  });
});
