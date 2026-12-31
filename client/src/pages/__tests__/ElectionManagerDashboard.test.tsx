import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userAuthReducer, {
  userAuthenticated,
} from "features/auth/userAuthSlice";
import { createElectionResponse } from "features/election-manager-dashboard/__tests__/testData";
import type { ElectionResponse } from "features/election-manager-dashboard/helpers/toElections";
import type { ManagementAccess } from "features/election-manager-dashboard/types/managementAccess.type";
import userReducer from "features/user/userSlice";
import { useAxios } from "hooks/useAxios";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { vi } from "vitest";

import ElectionManagerDashboard from "../ElectionManagerDashboard";

vi.mock("hooks/useAxios");
vi.mock(
  "embla-carousel-react",
  () => import("features/election-manager-dashboard/__tests__/fakeEmbla"),
);

const user = { username: "ada", firstname: "Ada", lastname: "Obi" };

const triggerRequest = vi.fn();

const Location = () => {
  const { pathname, state } = useLocation();
  return <p>{`${pathname} ${JSON.stringify(state)}`}</p>;
};

const renderPage = ({
  signedIn = true,
  response = null,
  error = null,
}: {
  signedIn?: boolean;
  response?: ManagementAccess | null;
  error?: { message: string } | null;
}) => {
  vi.mocked(useAxios).mockReturnValue({
    response,
    error,
    triggerRequest,
    clearError: vi.fn(),
  });
  const store = configureStore({
    reducer: { userAuth: userAuthReducer, userInfo: userReducer },
  });
  if (signedIn) store.dispatch(userAuthenticated({ role: "user" }));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/election-manager-dashboard"]}>
        <Routes>
          <Route
            path="/election-manager-dashboard"
            element={<ElectionManagerDashboard />}
          />
          <Route path="*" element={<Location />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

/** The organizations are behind a menu button on narrow screens, which is what jsdom acts as. */
const openMenu = async () =>
  fireEvent.click(await screen.findByRole("button", { name: "Open menu" }));

/** Answers requests for organizations, and for the elections of each one by its id. */
const respondWith = ({
  organizations,
  elections = {},
}: {
  organizations: { organization_id: string; name: string }[];
  elections?: Record<string, ElectionResponse[]>;
}) =>
  triggerRequest.mockImplementation(async ({ params: { url } }) => {
    if (url.startsWith("/api/v1/organization")) return organizations;
    return elections[url.split("/").pop()] ?? [];
  });

describe("ElectionManagerDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    triggerRequest.mockResolvedValue([]);
  });

  it("sends signed-out users to sign in", () => {
    renderPage({ signedIn: false });
    expect(
      screen.getByText('/signin {"from":"/election-manager-dashboard"}'),
    ).toBeInTheDocument();
    expect(triggerRequest).not.toHaveBeenCalled();
  });

  it("checks access before showing anything", () => {
    renderPage({});
    expect(triggerRequest).toHaveBeenCalledTimes(1);
    expect(triggerRequest).toHaveBeenCalledWith({
      params: { method: "GET", url: "/api/v1/dashboard/management-access" },
    });
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("sends free users who manage nothing back to their dashboard", () => {
    renderPage({
      response: {
        user,
        canManageElections: false,
        canCreateOrganizations: false,
      },
    });
    expect(screen.getByText("/dashboard null")).toBeInTheDocument();
  });

  it("lets paid users in to create organizations", async () => {
    renderPage({
      response: {
        user,
        canManageElections: true,
        canCreateOrganizations: true,
      },
    });
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Create your first organization",
      }),
    );
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByAltText("VoteNow")).toBeInTheDocument();
    expect(screen.getByText("Ada Obi")).toBeInTheDocument();
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "GET",
        url: "/api/v1/organization?role=election-manager",
      },
    });
  });

  it("lets free election managers in, and says that a new organization needs a paid plan", async () => {
    respondWith({ organizations: [{ organization_id: "o1", name: "Union" }] });
    renderPage({
      response: {
        user,
        canManageElections: true,
        canCreateOrganizations: false,
      },
    });
    await screen.findByRole("heading", { level: 1, name: "Elections" });
    await openMenu();
    expect(
      screen.getByRole("button", { name: "Union", current: true }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Create organization" }),
    );
    expect(
      await screen.findByRole("dialog", {
        name: "Creating organizations needs a paid plan",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Organization Name *"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("opens the form for a new organization from the sidebar for paid users", async () => {
    respondWith({ organizations: [{ organization_id: "o1", name: "Union" }] });
    renderPage({
      response: {
        user,
        canManageElections: true,
        canCreateOrganizations: true,
      },
    });
    await screen.findByRole("heading", { level: 1, name: "Elections" });
    await openMenu();
    fireEvent.click(
      screen.getByRole("button", { name: "Create organization" }),
    );
    expect(
      await screen.findByLabelText("Organization Name *"),
    ).toBeInTheDocument();
  });

  it("opens the first organization by name, and any other one on request", async () => {
    respondWith({
      organizations: [
        { organization_id: "o2", name: "Youth Club" },
        { organization_id: "o1", name: "Union" },
      ],
      elections: {
        o1: [createElectionResponse({ name: "Executive" })],
        o2: [createElectionResponse({ name: "Captain" })],
      },
    });
    renderPage({
      response: {
        user,
        canManageElections: true,
        canCreateOrganizations: true,
      },
    });
    expect(
      await screen.findByRole("rowheader", { name: "Executive" }),
    ).toBeInTheDocument();

    await openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Youth Club" }));
    expect(
      await screen.findByRole("rowheader", { name: "Captain" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Executive")).not.toBeInTheDocument();
  });

  it("renames the open organization and keeps it open", async () => {
    let name = "Union";
    triggerRequest.mockImplementation(
      async ({ params: { method, url, data } }) => {
        if (method === "PATCH") name = data.name;
        return url.startsWith("/api/v1/organization")
          ? [
              { organization_id: "o1", name },
              { organization_id: "o2", name: "Youth Club" },
            ]
          : [];
      },
    );
    renderPage({
      response: {
        user,
        canManageElections: true,
        canCreateOrganizations: true,
      },
    });
    fireEvent.click(
      await screen.findByRole("button", { name: "Rename Union" }),
    );
    fireEvent.change(await screen.findByLabelText("New name"), {
      target: { value: "Zoo Union" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save name" }));
    // The sidebar lists every organization, but only the open one can be deleted.
    expect(
      await screen.findByLabelText("Delete Zoo Union"),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Delete Youth Club"),
    ).not.toBeInTheDocument();
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "PATCH",
        url: "/api/v1/organization/organization/o1",
        data: { name: "Zoo Union" },
      },
    });
  });

  it("opens another organization once the open one is deleted", async () => {
    let organizations = [
      { organization_id: "o1", name: "Union" },
      { organization_id: "o2", name: "Youth Club" },
    ];
    triggerRequest.mockImplementation(async ({ params: { method, url } }) => {
      if (method === "DELETE") organizations = organizations.slice(1);
      if (url.startsWith("/api/v1/organization")) return [...organizations];
      return url.endsWith("o1") ? [createElectionResponse()] : [];
    });
    renderPage({
      response: {
        user,
        canManageElections: true,
        canCreateOrganizations: true,
      },
    });
    fireEvent.click(
      await screen.findByRole("button", { name: "Delete Union" }),
    );
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(
      "Its election will be deleted too",
    );
    fireEvent.click(screen.getByText("Delete organization"));
    expect(
      await screen.findByLabelText("Delete Youth Club"),
    ).toBeInTheDocument();
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "DELETE",
        url: "/api/v1/organization/organization/o1",
      },
    });
  });

  it("opens an election and goes back to the list", async () => {
    respondWith({
      organizations: [{ organization_id: "o1", name: "Union" }],
      elections: { o1: [createElectionResponse({ name: "Executive" })] },
    });
    renderPage({
      response: {
        user,
        canManageElections: true,
        canCreateOrganizations: true,
      },
    });
    fireEvent.click(
      await screen.findByRole("button", {
        name: /Continue setup ?: Executive/,
      }),
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Executive" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All elections" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Elections" }),
    ).toBeInTheDocument();
  });

  it("offers a retry when the check fails", () => {
    renderPage({ error: { message: "Network Error" } });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(triggerRequest).toHaveBeenCalledTimes(2);
  });
});
