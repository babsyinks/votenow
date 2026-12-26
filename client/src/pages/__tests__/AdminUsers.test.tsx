import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axios, { type InternalAxiosRequestConfig } from "axios";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { ManagedUser } from "features/admin/types/managedUserTypes";
import userAuthReducer, { userAuthenticated } from "features/auth/userAuthSlice";
import AdminUsers from "../AdminUsers";

const ada: ManagedUser = {
  userId: "u1",
  username: "ada",
  firstname: "Ada",
  lastname: "Obi",
  email: "ada@example.com",
  plan: "free",
  organizations: [{ organizationId: "o1", name: "Student Union", role: "user" }],
};

const organizations = [
  { organization_id: "o1", name: "Student Union" },
  { organization_id: "o2", name: "Student Council" },
];

let requests: { method?: string; url?: string; params?: unknown; data?: unknown }[];
let replies: { status: number; data: unknown }[];
const originalAdapter = axios.defaults.adapter;

/** Answers each request with the next reply. */
const adapter = async (config: InternalAxiosRequestConfig) => {
  const { method, url, params, data } = config;
  requests.push({ method, url, params, data: data && JSON.parse(data) });
  const { status, data: body } = replies.shift()!;
  const response = { status, data: body, statusText: "", headers: {}, config };
  if (status >= 400) {
    throw Object.assign(new Error("Failed"), { config, response });
  }
  return response;
};

const renderPage = (role = "admin") => {
  const store = configureStore({ reducer: { userAuth: userAuthReducer } });
  store.dispatch(userAuthenticated({ role }));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/admin/users"]}>
        <Routes>
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/" element={<p>Home</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

const findUser = async (user: ManagedUser = ada) => {
  replies.push({ status: 200, data: [user] });
  renderPage();
  fireEvent.change(screen.getByLabelText("User's email"), {
    target: { value: " ada@ " },
  });
  click("Search");
  return screen.findByRole("article", { name: "Ada Obi" });
};

describe("AdminUsers", () => {
  beforeEach(() => {
    requests = [];
    replies = [];
    axios.defaults.adapter = adapter;
  });

  afterAll(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("sends everyone but admins to the home page", () => {
    renderPage("user");
    expect(screen.getByText("Home")).toBeInTheDocument();
  });

  it("finds a user by email and shows their details", async () => {
    const card = within(await findUser());

    expect(requests[0]).toMatchObject({
      method: "get",
      url: "/api/v1/admin/users/search",
      params: { email: "ada@" },
    });
    expect(card.getByText("ada@example.com")).toBeInTheDocument();
    expect(card.getByLabelText("Plan")).toHaveValue("free");
    expect(card.getByText("Student Union")).toBeInTheDocument();
    expect(card.getByRole("button", { name: /Promote/ })).toBeEnabled();
  });

  it("says when no user matches", async () => {
    replies.push({ status: 200, data: [] });
    renderPage();
    fireEvent.change(screen.getByLabelText("User's email"), {
      target: { value: "nobody" },
    });
    click("Search");
    expect(
      await screen.findByText("No users found with that email."),
    ).toBeInTheDocument();
  });

  it("promotes a user, then demotes them", async () => {
    await findUser();
    const withRole = (role: "user" | "election-manager") => ({
      status: 200,
      data: { ...ada, organizations: [{ ...ada.organizations[0], role }] },
    });
    replies.push(withRole("election-manager"), withRole("user"));

    click("Promote to election manager in Student Union");
    expect(
      await screen.findByText("Role in Student Union is now Election manager."),
    ).toBeInTheDocument();

    click("Demote to user in Student Union");
    expect(
      await screen.findByText("Role in Student Union is now User."),
    ).toBeInTheDocument();
    expect(requests.slice(1)).toMatchObject([
      {
        method: "put",
        url: "/api/v1/admin/users/u1/organizations/o1",
        data: { role: "election-manager" },
      },
      { data: { role: "user" } },
    ]);
  });

  it("shows why a change failed and keeps the old role", async () => {
    await findUser();
    replies.push({ status: 404, data: { error: { message: "User not found" } } });

    click("Promote to election manager in Student Union");

    expect(await screen.findByRole("alert")).toHaveTextContent("User not found");
    expect(screen.getByRole("button", { name: /Promote/ })).toBeEnabled();
  });

  it("changes a user's plan", async () => {
    await findUser();
    replies.push({ status: 200, data: { ...ada, plan: "premium" } });
    expect(screen.getByRole("button", { name: "Save plan" })).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Plan"), {
      target: { value: "premium" },
    });
    click("Save plan");

    expect(await screen.findByText("Plan changed to Premium.")).toBeInTheDocument();
    expect(requests[1]).toMatchObject({
      method: "patch",
      url: "/api/v1/admin/users/u1/plan",
      data: { plan: "premium" },
    });
  });

  it("doesn't offer to change an admin's plan", async () => {
    await findUser({ ...ada, plan: "admin" });
    expect(screen.queryByLabelText("Plan")).not.toBeInTheDocument();
  });

  it("adds a user to an organization with a role", async () => {
    await findUser({ ...ada, organizations: [] });
    expect(
      screen.getByText("Not part of any organization yet."),
    ).toBeInTheDocument();

    click("Add to an organization");
    replies.push({ status: 200, data: organizations });
    fireEvent.change(screen.getByLabelText("Organization name"), {
      target: { value: "student" },
    });
    click("Find organization");
    fireEvent.click(await screen.findByLabelText("Student Council"));
    fireEvent.change(screen.getByLabelText("Role"), {
      target: { value: "election-manager" },
    });
    replies.push({
      status: 200,
      data: {
        ...ada,
        organizations: [
          {
            organizationId: "o2",
            name: "Student Council",
            role: "election-manager",
          },
        ],
      },
    });
    click("Add to organization");

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Demote to user in Student Council" }),
      ).toBeInTheDocument(),
    );
    expect(screen.queryByLabelText("Organization name")).not.toBeInTheDocument();
    expect(requests.slice(1)).toMatchObject([
      { url: "/api/v1/organization/search", params: { name: "student" } },
      {
        method: "put",
        url: "/api/v1/admin/users/u1/organizations/o2",
        data: { role: "election-manager" },
      },
    ]);
  });

  it("doesn't let an organization the user belongs to be picked again", async () => {
    await findUser();
    click("Add to an organization");
    replies.push({ status: 200, data: organizations });
    fireEvent.change(screen.getByLabelText("Organization name"), {
      target: { value: "student" },
    });
    click("Find organization");

    expect(
      await screen.findByLabelText("Student Union (already a member)"),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Add to organization" }),
    ).toBeDisabled();
  });
});
