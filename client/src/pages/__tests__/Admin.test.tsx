import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen } from "@testing-library/react";
import axios, { type InternalAxiosRequestConfig } from "axios";
import { Provider } from "react-redux";
import { vi } from "vitest";
import userAuthReducer from "features/auth/userAuthSlice";
import Admin from "../Admin";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const ORGANIZATIONS = [
  { organization_id: "o1", name: "Student Union" },
  { organization_id: "o2", name: "Chess Club" },
];
const ELECTIONS = [
  { election_id: "e1", name: "Executive Council", status: "inActive" },
  {
    election_id: "e2",
    name: "Sports Captains",
    status: "active_election_ended",
  },
  { election_id: "e3", name: "Board", status: "active_election_live" },
];

let requests: {
  method?: string;
  url?: string;
  params?: unknown;
  data?: unknown;
}[];
/** The message the server refuses every POST request with, if any. */
let refusal: string;
const originalAdapter = axios.defaults.adapter;

/** Stands in for the server. */
const adapter = async (config: InternalAxiosRequestConfig) => {
  const { method, url = "", params, data } = config;
  requests.push({
    method,
    url,
    params,
    data: typeof data === "string" ? JSON.parse(data) : data,
  });
  const reply = (status: number, body: unknown) => ({
    status,
    data: body,
    statusText: "",
    headers: {},
    config,
  });
  if (method === "post" && refusal) {
    const response = reply(400, { error: { message: refusal } });
    throw Object.assign(new Error("Failed"), { config, response });
  }
  if (url.endsWith("/organization/search")) return reply(200, ORGANIZATIONS);
  if (url.endsWith("/organization/admin")) {
    return reply(201, { organization_id: "o3", name: "Drama Society" });
  }
  if (url.endsWith("/election/organization/o3")) return reply(200, []);
  if (url.includes("/election/organization/")) return reply(200, ELECTIONS);
  if (url.endsWith("/election/")) {
    return reply(201, { election_id: "e4", name: "Treasurer Vote" });
  }
  return reply(201, { message: "success" });
};

const click = async (name: string | RegExp) =>
  fireEvent.click(await screen.findByRole("button", { name }));

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const chooseOrganization = async () => {
  type("Organization name", " union ");
  await click("Search");
  await click("Student Union");
  await click("Continue");
};

const openContestantForm = async () => {
  await chooseOrganization();
  await click(/^Executive Council/);
  await click("Continue");
};

const fillContestantForm = ({ keepPost = false } = {}) => {
  const picture = new File(["face"], "ada.png", { type: "image/png" });
  type("Surname", "Obi");
  type("First name", "Ada");
  if (!keepPost) type("Post", "vice president");
  type("Manifesto", "Open budgets");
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

  it("offers only elections that haven't started or have ended", async () => {
    await chooseOrganization();
    expect(
      await screen.findByRole("button", {
        name: /^Executive Council\s*Not started$/,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Sports Captains\s*Concluded$/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Board")).not.toBeInTheDocument();
  });

  it("adds a contestant to the chosen election, then clears the form", async () => {
    await openContestantForm();
    expect(
      screen.getByRole("button", { name: "Add contestant" }),
    ).toBeDisabled();
    const picture = fillContestantForm();
    expect(screen.getByText("Ada Obi")).toBeInTheDocument();
    await click("Add contestant");

    expect(await screen.findByText("Ada Obi was added.")).toBeInTheDocument();
    const { url, data } = requests[requests.length - 1];
    expect(url).toBe("/api/v1/election/contestants?electionId=e1");
    expect(Object.fromEntries(data as FormData)).toEqual({
      surname: "Obi",
      firstName: "Ada",
      post: "vice president",
      manifesto: "Open budgets",
      picture,
      election_id: "e1",
    });
    expect(screen.getByLabelText("Surname")).toHaveValue("");
    expect(screen.getByText("Choose a picture")).toBeInTheDocument();
  });

  it("saves an untouched post the same way as one picked from the list", async () => {
    await openContestantForm();
    const post = screen.getByLabelText<HTMLSelectElement>("Post");
    const shownPost = post.value;
    fillContestantForm();
    type("Post", shownPost);
    await click("Add contestant");
    await screen.findByText("Ada Obi was added.");

    // The form is cleared by now, so this post is the default one.
    fillContestantForm({ keepPost: true });
    await click("Add contestant");
    await screen.findByText("Ada Obi was added.");
    const savedPosts = requests
      .filter(({ data }) => data instanceof FormData)
      .map(({ data }) => (data as FormData).get("post"));
    expect(savedPosts).toEqual(["president", "president"]);
  });

  it("keeps the contestant's details when they could not be added", async () => {
    await openContestantForm();
    fillContestantForm();
    refusal = "Picture is too large";
    await click("Add contestant");

    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(screen.getByLabelText("Surname")).toHaveValue("Obi");
    expect(screen.getByText("ada.png")).toBeInTheDocument();
  });

  it("goes from a new organization to a new election to its contestants", async () => {
    await click("Create");
    type("Organization name", " Drama Society ");
    type("Election manager email", "manager@example.com");
    await click("Create organization");
    expect(
      await screen.findByText(/No inactive or concluded elections/),
    ).toBeInTheDocument();

    type("New election name", "Treasurer Vote");
    await click("Create election");
    expect(
      await screen.findByRole("heading", { name: "Add a contestant" }),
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
  });
});
