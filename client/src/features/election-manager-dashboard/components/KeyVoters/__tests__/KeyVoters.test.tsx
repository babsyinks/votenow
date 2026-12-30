import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import axios, { type AxiosRequestConfig } from "axios";
import { saveKeyFile } from "features/election-manager-dashboard/helpers/saveKeyFile";
import type {
  KeyVoter,
  KeyVoterList,
} from "features/election-manager-dashboard/types/keyVoter.type";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { toast } from "sonner";
import { vi } from "vitest";

import { createElection } from "../../../__tests__/testData";
import { KeyVoters } from "../KeyVoters";

import { store } from "@/app/rootReducer";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));
vi.mock("features/election-manager-dashboard/helpers/saveKeyFile", () => ({
  saveKeyFile: vi.fn(),
}));

const URL = "/api/v1/election/key-voters";
const originalAdapter = axios.defaults.adapter;
const onVotersChanged = vi.fn();

const createVoter = (overrides: Partial<KeyVoter>): KeyVoter => ({
  id: "ada",
  name: "Ada Obi",
  phone: "+2348031234567",
  email: null,
  status: "unsent",
  keyIssuedAt: null,
  reachableBy: ["sms"],
  ...overrides,
});
const ada = createVoter({});
const ben = createVoter({
  id: "ben",
  name: "Ben Eze",
  phone: null,
  email: "ben@example.com",
  status: "delivered",
  keyIssuedAt: "2026-12-28T10:00:00Z",
  reachableBy: ["email"],
});

let list: KeyVoterList;
let answers: Record<string, unknown>;
let refusal: string;
let requests: { route: string; data: unknown }[];

/** Stands in for the server. `answers` has what it replies to each request that isn't the list. */
const adapter = async (config: AxiosRequestConfig) => {
  const route = `${config.method} ${config.url?.replace(URL, "").replace(/\?.*/, "")}`;
  const isJson = typeof config.data === "string";
  requests.push({
    route,
    data: isJson ? JSON.parse(config.data) : config.data,
  });
  if (refusal && route !== "get ") {
    const response = { status: 400, data: { error: { message: refusal } } };
    throw Object.assign(new Error("Failed"), { config, response });
  }
  const data = route === "get " ? list : (answers[route] ?? {});
  return { status: 200, data, statusText: "", headers: {}, config };
};

const getSent = (route: string) =>
  requests.filter((request) => request.route === route).map(({ data }) => data);

const renderVoters = async () => {
  render(
    <Provider store={store}>
      <MemoryRouter>
        <KeyVoters
          election={createElection({ signInMethod: "voter_key" })}
          onVotersChanged={onVotersChanged}
        />
      </MemoryRouter>
    </Provider>,
  );
  await screen.findByRole("button", { name: "Send keys" });
};

const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));

const openSending = async () => {
  await renderVoters();
  click("Send keys");
  return within(await screen.findByRole("dialog"));
};

describe("KeyVoters", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requests = [];
    answers = {};
    refusal = "";
    list = {
      voters: [ada, ben],
      keyChannels: ["email", "sms"],
      smsCredits: 10,
      isSmsAvailable: true,
      preview: {
        sms: "Vote with Voter ID 12345678, Key ABCD-2345",
        emailSubject: "Vote in Exec",
      },
    };
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("lists voters with how far their keys got, and finds them by phone or name", async () => {
    await renderVoters();
    const voters = screen.getByRole("region", { name: "Voter list" });
    expect(voters).toHaveTextContent("2 people can vote");
    expect(within(voters).getByText("No key yet")).toBeInTheDocument();
    expect(within(voters).getByText("Delivered")).toBeInTheDocument();

    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "0803 123" } });
    expect(screen.getByText("Ada Obi")).toBeInTheDocument();
    expect(screen.queryByText("Ben Eze")).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: "nobody" } });
    expect(
      screen.getByText("Nobody on the list matches this."),
    ).toBeInTheDocument();
  });

  it("says that nobody can vote while the list is empty", async () => {
    list.voters = [];
    await renderVoters();
    expect(screen.getByText(/nobody can vote/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send keys" })).toBeDisabled();
  });

  it("adds a voter, then loads the list again", async () => {
    await renderVoters();
    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Chi" },
    });
    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "08031234568" },
    });
    click("Add");
    await waitFor(() => expect(onVotersChanged).toHaveBeenCalled());
    expect(getSent("post ")).toEqual([
      {
        electionId: "election-1",
        name: "Chi",
        phone: "08031234568",
        email: "",
      },
    ]);
    expect(getSent("get ")).toHaveLength(2);
    expect(toast.success).toHaveBeenCalledWith("Chi was added");
    expect(screen.getByLabelText("Name")).toHaveValue("");
  });

  it("says why a voter was not added until their details are changed", async () => {
    refusal = "This phone number is not valid";
    await renderVoters();
    const phone = screen.getByLabelText("Phone number");
    fireEvent.change(phone, { target: { value: "080" } });
    click("Add");
    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(phone).toHaveValue("080");
    expect(toast.error).not.toHaveBeenCalled();

    fireEvent.change(phone, { target: { value: "0803" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each([
    ["Send keys", "Send"],
    ["Download keys", "Download Excel file"],
    ["Give Ada Obi a new key on WhatsApp", "Make a key"],
  ])("says in the dialog why this failed: %s", async (opener, action) => {
    list.keyChannels = ["email", "file", "whatsapp"];
    refusal = "Voting has ended";
    await renderVoters();
    click(opener);
    const dialog = within(await screen.findByRole("dialog"));
    const everyone = dialog.queryByRole("radio", { name: "Everyone (2)" });
    if (everyone) fireEvent.click(everyone);
    fireEvent.click(dialog.getByRole("button", { name: action }));
    expect(await dialog.findByRole("alert")).toHaveTextContent(refusal);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("lists the rows of a file that were skipped, and why", async () => {
    answers["post /import"] = {
      addedCount: 1,
      skipped: [{ row: 4, reason: "No phone number or email" }],
    };
    await renderVoters();
    // Radix tabs open on mouse down.
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Import a file" }));
    fireEvent.submit(
      screen.getByRole("button", { name: "Import" }).closest("form")!,
    );
    expect(
      await screen.findByText("Row 4: No phone number or email"),
    ).toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith("1 voter added", {
      description: "1 row skipped. They are listed under the file.",
    });
  });

  it("shows what sending keys costs before sending them", async () => {
    answers["post /send"] = { queuedCount: 2 };
    const dialog = await openSending();
    fireEvent.click(dialog.getByRole("radio", { name: "Everyone (2)" }));
    expect(dialog.getByText("1 email")).toBeInTheDocument();
    expect(
      dialog.getByText(/1 voter can't be reached this way/),
    ).toBeInTheDocument();

    fireEvent.click(dialog.getByRole("checkbox", { name: "SMS" }));
    expect(dialog.getByText("1 email and 1 text")).toBeInTheDocument();
    expect(dialog.getByText("Uses 1 SMS credit of 10.")).toBeInTheDocument();
    expect(dialog.getByText(list.preview.sms)).toBeInTheDocument();
    expect(
      dialog.getByText(/One voter already has a key. It stops working/),
    ).toBeInTheDocument();

    fireEvent.click(dialog.getByRole("button", { name: "Send" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(getSent("post /send")).toEqual([
      {
        electionId: "election-1",
        group: "all",
        channels: ["email", "sms"],
        onlyTextWithoutEmail: false,
      },
    ]);
    expect(toast.success).toHaveBeenCalledWith("Sending keys to 2 voters");
  });

  it("asks for more credits instead of sending some of the texts", async () => {
    list.smsCredits = 0;
    const dialog = await openSending();
    fireEvent.click(dialog.getByRole("checkbox", { name: "SMS" }));
    expect(
      dialog.getByText(/You need 1 more SMS credit\./),
    ).toBeInTheDocument();
    expect(dialog.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("offers only the ways that are turned on, and says who to contact", async () => {
    list.keyChannels = ["sms"];
    list.isSmsAvailable = false;
    const dialog = await openSending();
    expect(
      dialog.getByRole("checkbox", {
        name: "Email (turned off for this election)",
      }),
    ).toBeDisabled();
    expect(
      dialog.getByRole("checkbox", { name: "SMS (not available yet)" }),
    ).toBeDisabled();
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));

    expect(
      screen.getByText(/Turned off.*Email, WhatsApp, File download/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Contact VoteNow to turn this on" }),
    ).toHaveAttribute("href", "/help");
    expect(
      screen.queryByRole("button", { name: /Download|WhatsApp/ }),
    ).not.toBeInTheDocument();
  });

  it("makes a key, then opens WhatsApp with a message for the voter", async () => {
    list.keyChannels = ["whatsapp"];
    answers["post /whatsapp"] = { phone: ada.phone, message: "Key & link #1" };
    await renderVoters();
    click("Give Ada Obi a new key on WhatsApp");
    fireEvent.click(await screen.findByRole("button", { name: "Make a key" }));
    expect(
      await screen.findByRole("link", { name: "Open WhatsApp" }),
    ).toHaveAttribute(
      "href",
      "https://wa.me/2348031234567?text=Key%20%26%20link%20%231",
    );
    expect(getSent("post /whatsapp")).toEqual([
      { electionId: "election-1", keyVoterId: "ada" },
    ]);
  });

  it("downloads the keys of voters who have none yet", async () => {
    const keys = [{ voterId: "48217730", key: "K7PM-9QXT" }];
    list.keyChannels = ["file"];
    answers["post /file"] = { keys };
    await renderVoters();
    click("Download keys");
    fireEvent.click(
      await screen.findByRole("button", { name: "Download Excel file" }),
    );
    await waitFor(() =>
      expect(saveKeyFile).toHaveBeenCalledWith("Student Union Election", keys),
    );
    expect(getSent("post /file")).toEqual([
      { electionId: "election-1", group: "unsent" },
    ]);
  });

  it("removes a voter after asking", async () => {
    await renderVoters();
    click("Remove Ben Eze");
    const question = within(await screen.findByRole("alertdialog"));
    fireEvent.click(question.getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(onVotersChanged).toHaveBeenCalled());
    expect(getSent("delete ")).toEqual([
      { electionId: "election-1", keyVoterId: "ben" },
    ]);
  });

  it("shows who did what in the history", async () => {
    answers["get /history"] = {
      history: [
        {
          id: "1",
          who: "Ngozi Eze",
          description: "removed Ada",
          date: "2026-12-28T10:00:00Z",
        },
      ],
    };
    await renderVoters();
    click("History");
    expect(await screen.findByText("Ngozi Eze")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toHaveTextContent(
      /Ngozi Eze removed Ada/,
    );
  });

  it("keeps up with keys that are still being sent", async () => {
    list.voters = [{ ...ada, status: "queued" }];
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderVoters();
    expect(screen.getByText(/1 still to go/)).toBeInTheDocument();
    list = { ...list, voters: [{ ...ada, status: "sent" }] };
    await vi.advanceTimersByTimeAsync(5000);
    expect(await screen.findByText("Key sent")).toBeInTheDocument();
    vi.useRealTimers();
  });
});
