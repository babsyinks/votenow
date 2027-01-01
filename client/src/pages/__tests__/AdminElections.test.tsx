import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import axios, { type AxiosRequestConfig } from "axios";
import type { ManagedElection } from "features/admin/types/managedElectionTypes";
import userAuthReducer from "features/auth/userAuthSlice";
import { Provider } from "react-redux";
import { toast } from "sonner";
import { vi } from "vitest";

import AdminElections from "../AdminElections";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const LIST_URL = "/api/v1/admin/elections";
let elections: ManagedElection[];
let canChange: boolean;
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
  if (!canChange) {
    const response = reply(500, { error: { message: "Database is down" } });
    throw Object.assign(new Error("Failed"), { config, response });
  }
  if (method === "patch") {
    const { electionId = url?.split("/").slice(-2)[0], ...changes } = body;
    elections = elections.map((election) =>
      election.electionId === electionId
        ? { ...election, ...changes }
        : election,
    );
    return reply(200, { message: "success" });
  }
  const deletedCount = elections.length;
  elections = elections.filter(
    ({ electionId }) => url !== LIST_URL && electionId !== body.electionId,
  );
  return reply(200, { deletedCount });
};

const renderPage = () => {
  const store = configureStore({ reducer: { userAuth: userAuthReducer } });
  render(
    <Provider store={store}>
      <AdminElections />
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
    canChange = true;
    elections = [
      {
        electionId: "e1",
        name: "Captain Election",
        organizationName: "Youth Club",
        status: "active_election_ended",
        showLiveResults: true,
        allowVoteCancelling: false,
        voteCountdownSeconds: 5,
        signInMethod: "email",
        keyChannels: ["email", "sms"],
      },
      {
        electionId: "e2",
        name: "Executive Election",
        organizationName: "Student Union",
        status: "active_election_live",
        showLiveResults: true,
        allowVoteCancelling: false,
        voteCountdownSeconds: 5,
        signInMethod: "voter_key",
        keyChannels: ["email", "sms"],
      },
    ];
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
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

  it("renames the picked election and shows its new name", async () => {
    renderPage();
    await click("Rename Captain Election");
    const field = await screen.findByLabelText("New name");
    expect(field).toHaveValue("Captain Election");
    expect(screen.getByRole("button", { name: "Save name" })).toBeDisabled();
    fireEvent.change(field, { target: { value: " Team Captains " } });
    await click("Save name");

    expect(await screen.findByText("Team Captains")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(requests).toContain("patch /api/v1/election/ e1");
    expect(toast.success).toHaveBeenCalledWith("Renamed to Team Captains");
  });

  it("hides an election's live vote results and remembers it", async () => {
    renderPage();
    await click("Settings for Executive Election");
    const setting = await screen.findByRole("switch", {
      name: "Show live vote results",
    });
    expect(setting).toBeChecked();
    fireEvent.click(setting);
    expect(setting).not.toBeChecked();

    await waitFor(() =>
      expect(requests).toEqual([
        `get ${LIST_URL} `,
        "patch /api/v1/election/settings e2",
        `get ${LIST_URL} `,
      ]),
    );
    expect(toast.success).toHaveBeenCalledWith("Settings saved");
    expect(elections.map(({ showLiveResults }) => showLiveResults)).toEqual([
      true,
      false,
    ]);

    await click("Close");
    await click("Settings for Executive Election");
    expect(
      await screen.findByRole("switch", { name: "Show live vote results" }),
    ).not.toBeChecked();
  });

  it("lets voters cancel votes, and sets for how long", async () => {
    renderPage();
    await click("Settings for Executive Election");
    fireEvent.click(
      await screen.findByRole("switch", { name: "Enable vote cancelling" }),
    );
    const countdown = await screen.findByLabelText(
      "Countdown to vote submission",
    );
    fireEvent.change(countdown, { target: { value: "10" } });
    fireEvent.blur(countdown);
    await waitFor(() =>
      expect(elections[1]).toMatchObject({
        showLiveResults: true,
        allowVoteCancelling: true,
        voteCountdownSeconds: 10,
      }),
    );
  });

  it("turns on a way for managers to give out keys, where voters need one", async () => {
    renderPage();
    await click("Settings for Executive Election");
    const download = await screen.findByRole("switch", {
      name: "File download",
    });
    expect(screen.getByRole("switch", { name: "SMS" })).toBeChecked();
    expect(download).not.toBeChecked();
    expect(download).toHaveAccessibleDescription(/every voter's codes/);
    fireEvent.click(download);

    await waitFor(() =>
      expect(elections[1].keyChannels).toEqual(["email", "sms", "file"]),
    );
    expect(requests).toContain(`patch ${LIST_URL}/e2/key-channels `);
    expect(toast.success).toHaveBeenCalledWith("Settings saved");

    await click("Close");
    await click("Settings for Captain Election");
    expect(
      await screen.findByRole("switch", { name: "Show live vote results" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("switch", { name: "File download" }),
    ).not.toBeInTheDocument();
  });

  it("switches a setting back when it can't be saved, and says why", async () => {
    canChange = false;
    renderPage();
    await click("Settings for Captain Election");
    const setting = await screen.findByRole("switch", {
      name: "Show live vote results",
    });
    fireEvent.click(setting);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "The settings were not changed",
        {
          description: "Database is down",
        },
      ),
    );
    expect(setting).toBeChecked();
  });

  it("deletes the picked election once the admin confirms", async () => {
    renderPage();
    await click("Delete Executive Election");
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(
      "Are you sure you want to delete Executive Election? This cannot be undone!" +
        "People are voting in it now. Its votes, results, positions, contestants, dates and " +
        "voter list will be deleted too. Its organization is kept.",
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
    canChange = false;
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
