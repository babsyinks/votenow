import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import axios, { type AxiosRequestConfig } from "axios";
import type { ManagedOrganization } from "features/admin/types/managedOrganizationTypes";
import userAuthReducer from "features/auth/userAuthSlice";
import { Provider } from "react-redux";
import { toast } from "sonner";
import { vi } from "vitest";

import AdminOrganizations from "../AdminOrganizations";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

let organizations: ManagedOrganization[];
let refusal: string;
let requests: string[];
const originalAdapter = axios.defaults.adapter;

/** Stands in for the server, keeping its own list of organizations. */
const adapter = async (config: AxiosRequestConfig) => {
  const { method, url = "", params } = config;
  requests.push(`${method} ${url} ${params?.name ?? config.data ?? ""}`);
  const reply = (status: number, data: unknown) => ({
    status,
    data,
    statusText: "",
    headers: {},
    config,
  });
  if (method === "get") {
    const found = organizations.filter(({ name }) =>
      name.toLowerCase().includes(params.name.toLowerCase()),
    );
    return reply(200, { organizations: found, total: found.length });
  }
  if (refusal) {
    const response = reply(409, { error: { message: refusal } });
    throw Object.assign(new Error("Failed"), { config, response });
  }
  if (method === "post") {
    const { amount } = JSON.parse(config.data);
    organizations = organizations.map((organization) =>
      url.includes(organization.organizationId)
        ? { ...organization, smsCredits: organization.smsCredits + amount }
        : organization,
    );
    return reply(200, { message: "success" });
  }
  const id = url.split("/").pop();
  organizations =
    method === "delete"
      ? organizations.filter(({ organizationId }) => organizationId !== id)
      : organizations.map((organization) =>
          organization.organizationId === id
            ? { ...organization, name: JSON.parse(config.data).name }
            : organization,
        );
  return reply(200, { message: "success" });
};

const click = async (name: string) =>
  fireEvent.click(await screen.findByRole("button", { name }));

describe("AdminOrganizations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requests = [];
    refusal = "";
    organizations = [
      {
        organizationId: "o1",
        name: "Student Union",
        electionCount: 2,
        hasLiveElection: true,
        smsCredits: 1200,
      },
      {
        organizationId: "o2",
        name: "Youth Club",
        electionCount: 0,
        hasLiveElection: false,
        smsCredits: 1,
      },
    ];
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
    const store = configureStore({ reducer: { userAuth: userAuthReducer } });
    render(
      <Provider store={store}>
        <AdminOrganizations />
      </Provider>,
    );
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("lists all organizations, then only those found by name", async () => {
    expect(await screen.findByText("Showing 2 of 2")).toBeInTheDocument();
    expect(
      screen.getByText("2 elections, 1,200 SMS credits"),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Organization name"), {
      target: { value: "chess" },
    });
    await click("Search");
    expect(
      await screen.findByText("No organizations found with that name."),
    ).toBeInTheDocument();
  });

  it("renames an organization", async () => {
    const name = "Young People's Club";
    await click("Rename Youth Club");
    fireEvent.change(await screen.findByLabelText("New name"), {
      target: { value: name },
    });
    await click("Save name");
    expect(await screen.findByText(name)).toBeInTheDocument();
    expect(requests).toContain(
      `patch /api/v1/organization/organization/o2 ${JSON.stringify({ name })}`,
    );
  });

  it("adds SMS credits that an organization paid for", async () => {
    await click("Add SMS credits for Youth Club");
    const field = await screen.findByLabelText("Credits to add");
    expect(screen.getByRole("button", { name: "Add credits" })).toBeDisabled();
    fireEvent.change(field, { target: { value: "500" } });
    await click("Add credits");
    expect(
      await screen.findByText("0 elections, 501 SMS credits"),
    ).toBeInTheDocument();
    expect(requests).toContain(
      'post /api/v1/admin/organizations/o2/sms-credits {"amount":500}',
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("keeps the dialog open and says why a name was refused", async () => {
    refusal = "An organization with this name already exists";
    await click("Rename Youth Club");
    const field = await screen.findByLabelText("New name");
    fireEvent.change(field, { target: { value: "Student Union" } });
    await click("Save name");
    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(field).toBeInvalid();
    expect(field).toHaveValue("Student Union");
    expect(toast.error).not.toHaveBeenCalled();

    fireEvent.change(field, { target: { value: "Student Unions" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("doesn't show why a name was refused when another one is renamed", async () => {
    refusal = "An organization with this name already exists";
    await click("Rename Youth Club");
    fireEvent.change(await screen.findByLabelText("New name"), {
      target: { value: "Student Union" },
    });
    await click("Save name");
    await screen.findByRole("alert");
    await click("Close");
    await click("Rename Student Union");
    expect(await screen.findByLabelText("New name")).toBeValid();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("says why SMS credits were not added", async () => {
    refusal = "An organization can't have fewer than 0 credits";
    await click("Add SMS credits for Youth Club");
    fireEvent.change(await screen.findByLabelText("Credits to add"), {
      target: { value: "5" },
    });
    await click("Add credits");
    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("warns about everything that goes with an organization before deleting it", async () => {
    await click("Delete Student Union");
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent(
      "People are voting in one of its elections now. Its 2 elections will be deleted too, " +
        "with all votes, results, positions, contestants, dates and voter lists. Its members " +
        "will no longer belong to it, but they keep their accounts.",
    );
    expect(requests).toHaveLength(1);
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Delete organization" }),
    );
    expect(await screen.findByText("Showing 1 of 1")).toBeInTheDocument();
    expect(requests).toContain("delete /api/v1/organization/organization/o1 ");
    expect(toast.success).toHaveBeenCalledWith("Student Union was deleted");
  });
});
