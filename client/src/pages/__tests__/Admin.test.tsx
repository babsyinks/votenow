import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import axios, { type InternalAxiosRequestConfig } from "axios";
import type { SetupElection } from "features/admin/types/electionSetupTypes";
import userAuthReducer from "features/auth/userAuthSlice";
import {
  dragOver,
  drop,
  mockRowLayout,
} from "features/election-manager-dashboard/__tests__/dragPositions";
import { createContestant } from "features/election-manager-dashboard/__tests__/testData";
import { Provider } from "react-redux";
import { toast } from "sonner";
import { vi } from "vitest";

import Admin from "../Admin";

import { writeRichText } from "@/__tests__/testUtils/richTextField";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

// Most of these go through every step, which takes a while when all tests run at the same time
vi.setConfig({ testTimeout: 15000 });

const ORGANIZATIONS = [
  { organization_id: "o1", name: "Student Union" },
  { organization_id: "o2", name: "Chess Club" },
];
const createElections = (): SetupElection[] => [
  {
    election_id: "e1",
    name: "Executive Council",
    status: "inActive",
    ballot: [{ position: "president", contestants: [createContestant("Ben")] }],
    positions: ["president"],
  },
  {
    election_id: "e2",
    name: "Sports Captains",
    status: "active_preElectionCountdown",
    ballot: [],
    positions: [],
  },
  {
    election_id: "e3",
    name: "Board",
    status: "active_election_live",
    ballot: [],
    positions: [],
  },
  {
    election_id: "e4",
    name: "Past Council",
    status: "active_election_ended",
    ballot: [{ position: "Treasurer", contestants: [createContestant("Cyn")] }],
    positions: ["Treasurer", "Librarian"],
  },
];

let requests: {
  method?: string;
  url?: string;
  params?: unknown;
  data?: unknown;
}[];
/** The message the server refuses every change with, if any. */
let refusal: string;
let elections: SetupElection[];
const originalAdapter = axios.defaults.adapter;

/** Changes the stored elections the way the server would. */
const change = (method = "", url: string, data: unknown) => {
  if (data instanceof FormData) {
    const { electionId, contestantId } =
      /(?:contestants\/(?<contestantId>[^?]+))?\?electionId=(?<electionId>.+)/.exec(
        url,
      )?.groups ?? {};
    const position = String(data.get("post"));
    const contestant = {
      ...createContestant(String(data.get("firstName"))),
      ...(contestantId && { contestant_id: contestantId }),
      surname: String(data.get("surname")),
    };
    elections = elections.map((election) =>
      election.election_id === electionId
        ? {
            ...election,
            ballot: [
              ...withoutContestant(election, contestantId),
              { position, contestants: [contestant] },
            ],
          }
        : election,
    );
    return;
  }
  const { electionId, positions, position, name } = data as {
    electionId: string;
    positions?: string[];
    position?: string;
    name?: string;
  };
  elections = elections.map((election) => {
    if (election.election_id !== electionId) return election;
    if (positions) return { ...election, positions };
    if (url.includes("/contestants/")) {
      const ballot = withoutContestant(election, url.split("/").pop());
      return { ...election, ballot };
    }
    if (method === "delete") {
      const kept = election.positions.filter((item) => item !== position);
      return { ...election, positions: kept };
    }
    const rename = (item: string) => (item === position ? String(name) : item);
    return {
      ...election,
      positions: election.positions.map(rename),
      ballot: election.ballot.map((entry) => ({
        ...entry,
        position: rename(entry.position),
      })),
    };
  });
};

/** The ballot once a contestant is taken off it. Positions without contestants aren't on it. */
const withoutContestant = ({ ballot }: SetupElection, id?: string) =>
  ballot
    .map(({ position, contestants }) => ({
      position,
      contestants: contestants.filter(
        ({ contestant_id }) => contestant_id !== id,
      ),
    }))
    .filter(({ contestants }) => contestants.length > 0);

/** Stands in for the server. */
const adapter = async (config: InternalAxiosRequestConfig) => {
  const { method, url = "", params, data } = config;
  const body = typeof data === "string" ? JSON.parse(data) : data;
  requests.push({ method, url, params, data: body });
  const reply = (status: number, body: unknown) => ({
    status,
    data: body,
    statusText: "",
    headers: {},
    config,
  });
  if (method !== "get" && refusal) {
    const response = reply(400, { error: { message: refusal } });
    throw Object.assign(new Error("Failed"), { config, response });
  }
  if (url.endsWith("/organization/search")) return reply(200, ORGANIZATIONS);
  if (url.endsWith("/organization/admin")) {
    return reply(201, { organization_id: "o3", name: "Drama Society" });
  }
  if (url.includes("/election/organization/")) return reply(200, elections);
  if (url.endsWith("/election/")) {
    const created = { election_id: "e5", name: "Treasurer Vote" };
    elections = [{ ...created, status: "inActive", ballot: [], positions: [] }];
    return reply(201, created);
  }
  change(method, url, body);
  return reply(201, { message: "success" });
};

const click = async (name: string | RegExp) =>
  fireEvent.click(await screen.findByRole("button", { name }));

/** Presses a button in the dialog that asks before something is deleted. */
const answer = async (name: string) =>
  fireEvent.click(
    within(await screen.findByRole("alertdialog")).getByRole("button", {
      name,
    }),
  );

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const chooseOrganization = async () => {
  type("Organization name", " union ");
  await click("Search");
  await click("Student Union");
  await click("Continue");
};

const openPositions = async (election = /^Executive Council/) => {
  await chooseOrganization();
  await click(election);
  await click("Continue");
};

const openContestantForm = async () => {
  await openPositions();
  await click("Add Vice President");
  await click("Continue");
};

const listedPositions = () =>
  within(screen.getByRole("list", { name: "Positions" }))
    .getAllByRole("listitem")
    .map(({ textContent }) => textContent);

/** The lists of positions sent to the server, in the order they arrived. */
const savedOrders = () =>
  requests
    .filter(({ url }) => url === "/api/v1/election/positions/order")
    .map(({ method, data }) => ({ method, data }));

const fillContestantForm = async () => {
  const picture = new File(["face"], "ada.png", { type: "image/png" });
  type("Surname", "Obi");
  type("First name", "Ada");
  type("Position", "Vice President");
  await writeRichText("Manifesto", "<p>Open budgets</p>");
  fireEvent.change(screen.getByLabelText("Choose a picture"), {
    target: { files: [picture] },
  });
  return picture;
};

describe("Admin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requests = [];
    refusal = "";
    elections = createElections();
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
    URL.createObjectURL = vi.fn(() => "blob:picture");
    URL.revokeObjectURL = vi.fn();
    const store = configureStore({ reducer: { userAuth: userAuthReducer } });
    render(
      <Provider store={store}>
        <Admin />
      </Provider>,
    );
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("opens each step only once the one before it is done", async () => {
    const step = (name: RegExp) => screen.getByRole("button", { name });
    expect(step(/^Organization/)).toHaveAttribute("aria-current", "step");
    expect(step(/^Election/)).toBeDisabled();
    expect(step(/^Contestant/)).toBeDisabled();
    expect(step(/^Continue/)).toBeDisabled();

    await chooseOrganization();
    expect(requests[0].params).toEqual({ name: "union" });
    expect(step(/^Organization/)).toHaveTextContent("Student Union");
    expect(step(/^Election/)).toHaveAttribute("aria-current", "step");
    expect(step(/^Contestant/)).toBeDisabled();
    expect(
      screen.getByRole("heading", { name: "Choose an election" }),
    ).toHaveFocus();
  });

  it("offers every election except those people are voting in", async () => {
    await chooseOrganization();
    expect(
      await screen.findByRole("button", {
        name: /^Executive Council\s*Not started$/,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Sports Captains\s*Not started$/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Past Council\s*Concluded$/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Board")).not.toBeInTheDocument();
  });

  it("adds a contestant to the chosen election, then clears the form", async () => {
    await openContestantForm();
    expect(
      screen.getByRole("button", { name: "Add contestant" }),
    ).toBeDisabled();
    const picture = await fillContestantForm();
    expect(screen.getByText("Ada Obi")).toBeInTheDocument();
    await click("Add contestant");

    expect(await screen.findByText("Ada Obi was added.")).toBeInTheDocument();
    const { url, data } =
      requests.find(({ data }) => data instanceof FormData) ?? {};
    expect(url).toBe("/api/v1/election/contestants?electionId=e1");
    expect(Object.fromEntries(data as FormData)).toEqual({
      surname: "Obi",
      firstName: "Ada",
      post: "Vice President",
      manifesto: "<p>Open budgets</p>",
      profile: "",
      picture,
      election_id: "e1",
    });
    expect(screen.getByLabelText("Surname")).toHaveValue("");
    expect(screen.getByText("Choose a picture")).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: "Edit Ada Obi" }),
    ).toBeInTheDocument();
  });

  it("asks for a position before contestants can be added", async () => {
    await openPositions(/^Sports Captains/);
    expect(
      screen.getByRole("heading", { name: "Add the positions" }),
    ).toHaveFocus();
    expect(screen.getByRole("button", { name: /^Contestant/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();

    type("New position", " Time Keeper ");
    await click("Add");
    await click("Add Treasurer");
    expect(listedPositions()).toEqual(["Time Keeper", "Treasurer"]);
    expect(
      screen.queryByRole("button", { name: "Add Treasurer" }),
    ).not.toBeInTheDocument();

    await click("Continue");
    expect(
      within(screen.getByLabelText("Position"))
        .getAllByRole("option")
        .map(({ textContent }) => textContent),
    ).toEqual(["Select a position", "Time Keeper", "Treasurer"]);
  });

  it("says under a new position why it can't be added until it is changed", async () => {
    await openPositions();
    const field = screen.getByLabelText("New position");
    type("New position", "PRESIDENT");
    await click("Add");
    expect(field).toBeInvalid();
    expect(field).toHaveValue("PRESIDENT");
    expect(field.closest("form")).toContainElement(screen.getByRole("alert"));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This position already exists",
    );

    type("New position", "Bursar");
    expect(field).toBeValid();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renames positions, and deletes them once the admin confirms", async () => {
    await openPositions();
    expect(listedPositions()).toEqual(["president1 contestant"]);
    expect(
      screen.queryByRole("button", { name: "Add President" }),
    ).not.toBeInTheDocument();

    await click("Add Treasurer");
    await click("Rename Treasurer");
    type("New name for Treasurer", "President");
    await click("Save name");
    const newName = screen.getByLabelText("New name for Treasurer");
    expect(newName).toBeInvalid();
    expect(newName.closest("form")).toContainElement(screen.getByRole("alert"));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This position already exists",
    );
    type("New name for Treasurer", "Bursar");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await click("Save name");
    expect(listedPositions()).toEqual(["president1 contestant", "Bursar"]);

    await click("Delete Bursar");
    expect(await screen.findByRole("alertdialog")).toHaveAccessibleName(
      "Are you sure you want to delete Bursar? This cannot be undone!",
    );
    await answer("Delete position");
    expect(listedPositions()).toEqual(["president1 contestant"]);
    await waitFor(() =>
      expect(requests).toContainEqual(
        expect.objectContaining({
          method: "delete",
          url: "/api/v1/election/positions",
          data: { electionId: "e1", position: "Bursar" },
        }),
      ),
    );
  });

  it("renames a position with contestants, but asks to remove them before deleting it", async () => {
    await openPositions();
    await click("Rename president");
    type("New name for president", "Chairperson");
    await click("Save name");
    await waitFor(() =>
      expect(listedPositions()).toEqual(["Chairperson1 contestant"]),
    );
    expect(requests).toContainEqual(
      expect.objectContaining({
        method: "patch",
        url: "/api/v1/election/positions",
        data: { electionId: "e1", position: "president", name: "Chairperson" },
      }),
    );

    await click("Delete Chairperson");
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent(
      "Remove all contestants for this position first",
    );
    expect(
      within(dialog).queryByRole("button", { name: "Delete position" }),
    ).not.toBeInTheDocument();
    await answer("Got it");
    expect(listedPositions()).toEqual(["Chairperson1 contestant"]);
  });

  it("edits a contestant and keeps their picture unless another is chosen", async () => {
    await openContestantForm();
    type("Surname", "Unfinished");
    await click("Edit Ben Obi");
    expect(
      screen.getByRole("heading", { name: "Editing Ben Obi" }),
    ).toHaveFocus();
    expect(screen.getByLabelText("Position")).toHaveValue("president");
    type("First name", "Benjamin");
    type("Position", "Vice President");
    await click("Save changes");

    expect(
      await screen.findByText("Benjamin Obi was saved."),
    ).toBeInTheDocument();
    const { method, url, data } =
      requests.find(({ data }) => data instanceof FormData) ?? {};
    expect(method).toBe("patch");
    expect(url).toBe(
      "/api/v1/election/contestants/contestant-Ben?electionId=e1",
    );
    expect(Object.fromEntries(data as FormData)).toEqual({
      surname: "Obi",
      firstName: "Benjamin",
      post: "Vice President",
      manifesto: "<p>Better meals</p>",
      profile: "",
      election_id: "e1",
    });
    expect(
      await screen.findByRole("button", { name: "Edit Benjamin Obi" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Surname")).toHaveValue("Unfinished");
  });

  it("deletes a contestant once the admin confirms, and stops editing them", async () => {
    await openPositions();
    await click("Continue");
    await click("Edit Ben Obi");
    await click("Delete Ben Obi");
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(
      "They will be taken off the ballot for president.",
    );
    await answer("Delete contestant");

    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Edit Ben Obi" }),
      ).not.toBeInTheDocument(),
    );
    expect(toast.success).toHaveBeenCalledWith("Ben Obi was deleted");
    expect(requests).toContainEqual(
      expect.objectContaining({
        method: "delete",
        url: "/api/v1/election/contestants/contestant-Ben",
        data: { electionId: "e1" },
      }),
    );
    expect(
      screen.getByRole("heading", { name: "Add a contestant" }),
    ).toBeInTheDocument();
  });

  it("does not let a concluded election's contestants be changed", async () => {
    await openPositions(/^Past Council/);
    expect(
      screen.queryByRole("button", { name: "Rename Treasurer" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Delete Librarian" }),
    ).toBeInTheDocument();
    await click("Continue");
    expect(screen.getByRole("button", { name: "Edit Cyn Obi" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Delete Cyn Obi" }),
    ).toBeDisabled();
    expect(screen.getByText(/Voting has closed/)).toBeInTheDocument();
  });

  it("reorders positions and saves each order in turn", async () => {
    await openPositions(/^Sports Captains/);
    await click("Add General Secretary");
    await click("Add Treasurer");
    await click("Add President");
    await click("Move President up");
    await click("Move President up");
    const expected = ["President", "General Secretary", "Treasurer"];
    expect(listedPositions()).toEqual(expected);
    expect(
      screen.getByRole("button", { name: "Move President up" }),
    ).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("President is 1 of 3")).toHaveRole("status");

    await waitFor(() => expect(savedOrders()).toHaveLength(5));
    expect(savedOrders()[4]).toEqual({
      method: "put",
      data: { electionId: "e2", positions: expected },
    });
    await click("Continue");
    expect(
      within(screen.getByLabelText("Position"))
        .getAllByRole("option")
        .map(({ textContent }) => textContent),
    ).toEqual(["Select a position", ...expected]);
  });

  it("drags a position to the end of the list and saves the order once", async () => {
    await openPositions(/^Sports Captains/);
    await click("Add General Secretary");
    await click("Add Treasurer");
    await click("Add President");
    await waitFor(() => expect(savedOrders()).toHaveLength(3));

    const layout = mockRowLayout();
    await dragOver("General Secretary", 2);
    expect(savedOrders()).toHaveLength(3);
    await drop();
    layout.mockRestore();

    const expected = ["Treasurer", "President", "General Secretary"];
    expect(listedPositions()).toEqual(expected);
    await waitFor(() => expect(savedOrders()).toHaveLength(4));
    expect(savedOrders()[3]).toEqual({
      method: "put",
      data: { electionId: "e2", positions: expected },
    });
  });

  it("goes back to the last saved order when a new one is refused", async () => {
    await openPositions(/^Sports Captains/);
    await click("Add Treasurer");
    await click("Add President");
    await waitFor(() => expect(savedOrders()).toHaveLength(2));
    refusal = "Positions can't be changed while voting is open";
    await click("Move President up");
    expect(listedPositions()).toEqual(["President", "Treasurer"]);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "The positions were not changed",
        { description: refusal },
      ),
    );
    expect(listedPositions()).toEqual(["Treasurer", "President"]);
  });

  it("counts a contestant towards their position once they are added", async () => {
    await openContestantForm();
    await fillContestantForm();
    await click("Add contestant");
    await screen.findByText("Ada Obi was added.");
    expect(screen.getByLabelText("Position")).toHaveValue("");

    await click(/^Positions/);
    await waitFor(() =>
      expect(listedPositions()).toEqual([
        "president1 contestant",
        "Vice President1 contestant",
      ]),
    );
  });

  it("keeps each election's positions apart", async () => {
    await openContestantForm();
    type("Position", "Vice President");

    await click(/^Election/);
    await click(/^Sports Captains/);
    expect(screen.getByRole("button", { name: /^Contestant/ })).toBeDisabled();
    await click("Continue");
    await click("Add Vice Chairman");
    await click("Continue");
    expect(screen.getByLabelText("Position")).toHaveValue("");

    await click(/^Election/);
    await click(/^Executive Council/);
    await click("Continue");
    expect(listedPositions()).toHaveLength(2);
    expect(screen.getByText("Vice President")).toBeInTheDocument();
  });

  it("keeps the contestant's details when they could not be added", async () => {
    await openContestantForm();
    await fillContestantForm();
    refusal = "Picture is too large";
    await click("Add contestant");

    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(screen.getByLabelText("Surname")).toHaveValue("Obi");
    expect(screen.getByText("ada.png")).toBeInTheDocument();
    type("Surname", "Obiora");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("goes from a new organization to a new election to its contestants", async () => {
    elections = [];
    await click("Create");
    type("Organization name", " Drama Society ");
    type("Election manager email", "manager@example.com");
    await click("Create organization");
    expect(
      await screen.findByText(/No elections to set up/),
    ).toBeInTheDocument();

    type("New election name", "Treasurer Vote");
    await click("Create election");
    expect(
      await screen.findByRole("heading", { name: "Add the positions" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("list", { name: "Positions" }),
    ).not.toBeInTheDocument();
    await click("Add Treasurer");
    await click("Continue");
    expect(
      screen.getByRole("heading", { name: "Add a contestant" }),
    ).toBeInTheDocument();
    expect(requests.filter(({ method }) => method === "post")).toEqual([
      expect.objectContaining({
        url: "/api/v1/organization/admin",
        data: {
          name: "Drama Society",
          description: "",
          managerEmail: "manager@example.com",
        },
      }),
      expect.objectContaining({
        url: "/api/v1/election/",
        data: { organizationId: "o3", name: "Treasurer Vote", mode: "demo" },
      }),
    ]);
  });

  it("says why an organization could not be created", async () => {
    refusal = "No user has that email";
    await click("Create");
    type("Organization name", "Drama Society");
    type("Election manager email", "nobody@example.com");
    await click("Create organization");
    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(
      screen.getByRole("heading", { name: "Choose an organization" }),
    ).toBeInTheDocument();

    type("Election manager email", "somebody@example.com");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("says why an election could not be created until its name is changed", async () => {
    await click("Create");
    type("Organization name", "Drama Society");
    type("Election manager email", "manager@example.com");
    await click("Create organization");
    const field = await screen.findByLabelText("New election name");
    refusal = "This organization already has an election with this name";
    type("New election name", "Treasurer Vote");
    await click("Create election");
    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(field).toBeInvalid();
    expect(field).toHaveValue("Treasurer Vote");

    type("New election name", "Treasurer Vote 2");
    expect(field).toBeValid();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
