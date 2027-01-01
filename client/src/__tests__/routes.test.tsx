import { publicPages } from "util/publicPages";

import type { RouteConfigEntry } from "@react-router/dev/routes";
import { configureStore } from "@reduxjs/toolkit";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userAuthReducer, {
  userAuthenticated,
} from "features/auth/userAuthSlice";
import type { ComponentType } from "react";
import { Provider } from "react-redux";
import {
  createMemoryRouter,
  RouterProvider,
  type RouteObject,
} from "react-router-dom";
import { vi } from "vitest";

import routes from "../routes";

vi.mock("pages/HomePage", () => ({ default: () => <div>Home Page</div> }));
vi.mock("pages/Register", () => ({ default: () => <div>Register Page</div> }));
vi.mock("pages/SignIn", () => ({ default: () => <div>Sign In Page</div> }));
vi.mock("pages/SignUpStart", () => ({
  default: () => <div>Sign Up Start Page</div>,
}));
vi.mock("pages/VerifyCode", () => ({
  default: () => <div>Verify Code Page</div>,
}));
vi.mock("pages/OAuthSuccess", () => ({
  default: () => <div>OAuth Success Page</div>,
}));
vi.mock("pages/ForgotPassword", () => ({
  default: () => <div>Forgot Password Page</div>,
}));
vi.mock("pages/ResetPassword", () => ({
  default: () => <div>Reset Password Page</div>,
}));
vi.mock("pages/Admin", () => ({ default: () => <div>Admin Page</div> }));
vi.mock("pages/AdminElections", () => ({
  default: () => <div>Admin Elections Page</div>,
}));
vi.mock("pages/AdminOrganizations", () => ({
  default: () => <div>Admin Organizations Page</div>,
}));
vi.mock("pages/AdminUsers", () => ({
  default: () => <div>Admin Users Page</div>,
}));
vi.mock("pages/VotingProcess", () => ({
  default: () => <div>Voting Process Page</div>,
}));
vi.mock("pages/ElectionTimerSettings", () => ({
  default: () => <div>Election Timer Settings Page</div>,
}));
vi.mock("pages/Help", () => ({ default: () => <div>Help Page</div> }));
vi.mock("pages/Results", () => ({ default: () => <div>Results Page</div> }));
vi.mock("pages/ElectionStatistics", () => ({
  default: () => <div>Statistics Page</div>,
}));
vi.mock("pages/ContestantsElections", () => ({
  default: () => <div>Contestants Elections Page</div>,
}));
vi.mock("layout/ElectionContestantsLayout", async () => ({
  default: (await import("react-router-dom")).Outlet,
}));
vi.mock("pages/ElectionContestants", () => ({
  default: () => <div>Election Contestants Page</div>,
}));
vi.mock("pages/ContestantProfile", () => ({
  default: () => <div>Contestant Profile Page</div>,
}));
vi.mock("pages/ManifestosElections", () => ({
  default: () => <div>Manifestos Elections Page</div>,
}));
vi.mock("pages/ElectionManifestos", () => ({
  default: () => <div>Election Manifestos Page</div>,
}));
vi.mock("pages/ContestantManifesto", () => ({
  default: () => <div>Contestant Manifesto Page</div>,
}));
vi.mock("pages/UserDashboard", () => ({
  default: () => <div>User Dashboard Page</div>,
}));
vi.mock("pages/NotAuthorized", () => ({
  default: () => <div>Not Authorized Page</div>,
}));
vi.mock("pages/NotFound", () => ({ default: () => <div>404 Not Found</div> }));
vi.mock("pages/ElectionManagerDashboard", () => ({
  default: () => <div>Election Manager Dashboard Page</div>,
}));
vi.mock("util/loadFontAwesome", () => ({ default: vi.fn() }));
vi.mock("hooks/useAxios", () => {
  const request = { response: null, error: null, triggerRequest: vi.fn() };
  return { useAxios: () => request };
});

const sources = import.meta.glob<string>("../pages/*.tsx", {
  eager: true,
  query: "?raw",
  import: "default",
});

const files = import.meta.glob<{ default: ComponentType }>(
  "../{pages,layout}/*.tsx",
  { eager: true },
);

/** Turns an entry of routes.ts into a route, as React Router's build does. */
const toRoute = ({
  path,
  index,
  children,
  file,
}: RouteConfigEntry): RouteObject => {
  const Component = files[`../${file}`]?.default;
  if (index) return { index, Component };
  return { path, Component, children: children?.map(toRoute) };
};

/** Opens an address in the app, optionally signed in with a role. */
const open = (address: string, role?: string) => {
  const store = configureStore({ reducer: { userAuth: userAuthReducer } });
  if (role) store.dispatch(userAuthenticated({ role }));

  const router = createMemoryRouter(routes.map(toRoute), {
    initialEntries: [address],
  });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return router;
};

const querySignOut = () => screen.queryByRole("button", { name: "Sign Out" });

describe("routes", () => {
  it.each([
    ["/", "Home Page"],
    ["/help", "Help Page"],
    ["/register", "Register Page"],
    ["/signin", "Sign In Page"],
    ["/signup-start", "Sign Up Start Page"],
    ["/verify-code", "Verify Code Page"],
    ["/oauth-success", "OAuth Success Page"],
    ["/forgot-password", "Forgot Password Page"],
    ["/reset-password/abc123", "Reset Password Page"],
    ["/not-authorized", "Not Authorized Page"],
    ["/some/unknown/path", "404 Not Found"],
  ])("shows %s to everyone as the %s", async (address, page) => {
    open(address);
    expect(await screen.findByText(page)).toBeInTheDocument();
  });

  it.each([
    ["/vote", "Voting Process Page"],
    ["/abc12345/vote", "Voting Process Page"],
    ["/dashboard", "User Dashboard Page"],
  ])("shows %s to signed-in users as the %s", async (address, page) => {
    open(address, "user");
    expect(await screen.findByText(page)).toBeInTheDocument();
  });

  it("sends an election's short link to its voting page", async () => {
    const router = open("/abc12345", "user");
    expect(await screen.findByText("Voting Process Page")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/abc12345/vote");
  });

  it.each([
    ["/admin", "Admin Page"],
    ["/admin/organizations", "Admin Organizations Page"],
    ["/admin/elections", "Admin Elections Page"],
    ["/admin/users", "Admin Users Page"],
    ["/time", "Election Timer Settings Page"],
  ])("shows %s to admins, with a Sign Out button", async (address, page) => {
    open(address, "admin");
    expect(await screen.findByText(page)).toBeInTheDocument();
    expect(querySignOut()).toBeInTheDocument();
  });

  it("sends people who aren't admins from the admin pages to the home page", async () => {
    open("/admin/users", "user");
    expect(await screen.findByText("Home Page")).toBeInTheDocument();
    expect(screen.queryByText("Admin Users Page")).not.toBeInTheDocument();
  });

  it.each([
    ["/results", "Results Page"],
    ["/abc12345/results", "Results Page"],
    ["/abc12345/statistics", "Statistics Page"],
    ["/contestants", "Contestants Elections Page"],
    ["/abc12345/contestants", "Election Contestants Page"],
    ["/abc12345/contestants/c1", "Contestant Profile Page"],
    ["/manifestos", "Manifestos Elections Page"],
    ["/abc12345/manifestos", "Election Manifestos Page"],
    ["/abc12345/manifestos/c1", "Contestant Manifesto Page"],
  ])("shows %s with a Sign Out button in the header", async (address, page) => {
    open(address, "user");
    expect(await screen.findByText(page)).toBeInTheDocument();
    expect(screen.getByRole("banner")).toContainElement(querySignOut());
    expect(screen.getByRole("banner")).not.toHaveClass("fixed");
  });

  it("leaves the election manager dashboard to show its own Sign Out button", async () => {
    open("/election-manager-dashboard", "user");
    expect(
      await screen.findByText("Election Manager Dashboard Page"),
    ).toBeInTheDocument();
    expect(querySignOut()).not.toBeInTheDocument();
  });

  it("doesn't show a Sign Out button to people who aren't signed in", async () => {
    open("/results");
    expect(await screen.findByText("Results Page")).toBeInTheDocument();
    expect(querySignOut()).not.toBeInTheDocument();
  });

  it("shows the logo above the results, which leads to the homepage", async () => {
    const router = open("/abc12345/results");
    fireEvent.click(
      await screen.findByRole("link", { name: "VoteNow homepage" }),
    );
    expect(await screen.findByText("Home Page")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
  });

  it("starts at the top of each page that is opened from another one", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockReturnValue();
    const router = open("/abc12345/contestants", "user");
    await screen.findByText("Election Contestants Page");
    expect(scrollTo).not.toHaveBeenCalled();

    await act(() => router.navigate("/abc12345/contestants/c1"));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    await act(() => router.navigate(-1));
    expect(screen.getByText("Election Contestants Page")).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it("doesn't show a Sign Out button on the sign-in page", async () => {
    open("/signin", "user");
    expect(await screen.findByText("Sign In Page")).toBeInTheDocument();
    expect(querySignOut()).not.toBeInTheDocument();
  });

  it("has no page that shows another page, as its props would be lost", () => {
    Object.values(sources).forEach((source) =>
      expect(source).not.toMatch(/from "(\.|@?\/?pages)\/[A-Z]\w*"/),
    );
  });

  it("only leaves public pages out of the layout that waits for saved state", () => {
    const pages = routes.filter(({ file }) => file.startsWith("pages/"));
    const paths = pages.map(({ path = "" }) => `/${path}`);
    expect(paths).toEqual(publicPages);
  });
});
