import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import userAuthReducer, {
  userAuthenticated,
} from "features/auth/userAuthSlice";
import { Provider } from "react-redux";
import { MemoryRouter, type InitialEntry } from "react-router-dom";
import AppRoutes from "routes/AppRoutes";
import { vi } from "vitest";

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
vi.mock("pages/Results", () => ({
  default: ({ view }: { view?: string }) => (
    <div>{view === "statistics" ? "Statistics Page" : "Results Page"}</div>
  ),
}));
vi.mock("pages/UserDashboard", () => ({
  default: () => <div>User Dashboard Page</div>,
}));
vi.mock("pages/NotFound", () => ({ default: () => <div>404 Not Found</div> }));
vi.mock("pages/ElectionManagerDashboard", () => ({
  default: () => <div>Election Manager Dashboard Page</div>,
}));

const renderWithRoute = (
  route: InitialEntry,
  authenticated = false,
  role = "user",
) => {
  const store = configureStore({ reducer: { userAuth: userAuthReducer } });
  if (authenticated) {
    store.dispatch(userAuthenticated({ role }));
  }

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  );
};

describe("AppRoutes", () => {
  it("renders HomePage at '/'", () => {
    renderWithRoute("/");
    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });

  it("renders Register page at '/register'", () => {
    renderWithRoute("/register");
    expect(screen.getByText("Register Page")).toBeInTheDocument();
  });

  it("renders SignIn page at '/signin'", () => {
    renderWithRoute("/signin");
    expect(screen.getByText("Sign In Page")).toBeInTheDocument();
  });

  it("renders SignUpStart page at '/signup-start'", () => {
    renderWithRoute("/signup-start");
    expect(screen.getByText("Sign Up Start Page")).toBeInTheDocument();
  });

  it("renders VerifyCode page at '/verify-code'", () => {
    renderWithRoute("/verify-code");
    expect(screen.getByText("Verify Code Page")).toBeInTheDocument();
  });

  it("renders OAuthSuccess page at '/oauth-success'", () => {
    renderWithRoute("/oauth-success");
    expect(screen.getByText("OAuth Success Page")).toBeInTheDocument();
  });

  it("renders ForgotPassword page at '/forgot-password'", () => {
    renderWithRoute("/forgot-password");
    expect(screen.getByText("Forgot Password Page")).toBeInTheDocument();
  });

  it("renders ResetPassword page at '/reset-password/abc123'", () => {
    renderWithRoute("/reset-password/abc123");
    expect(screen.getByText("Reset Password Page")).toBeInTheDocument();
  });

  it("renders Admin page at '/admin'", () => {
    renderWithRoute("/admin", true, "admin");
    expect(screen.getByText("Admin Page")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign Out" }),
    ).toBeInTheDocument();
  });

  it("renders the page for managing organizations at '/admin/organizations'", () => {
    renderWithRoute("/admin/organizations", true, "admin");
    expect(screen.getByText("Admin Organizations Page")).toBeInTheDocument();
  });

  it("renders the page for managing elections at '/admin/elections'", () => {
    renderWithRoute("/admin/elections", true, "admin");
    expect(screen.getByText("Admin Elections Page")).toBeInTheDocument();
  });

  it("renders the user management page at '/admin/users'", () => {
    renderWithRoute("/admin/users", true, "admin");
    expect(screen.getByText("Admin Users Page")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign Out" }),
    ).toBeInTheDocument();
  });

  it("sends people who aren't admins from the admin pages to the home page", () => {
    renderWithRoute("/admin/users", true);
    expect(screen.getByText("Home Page")).toBeInTheDocument();
    expect(screen.queryByText("Admin Users Page")).not.toBeInTheDocument();
  });

  it("renders VotingProcess page at '/vote'", () => {
    renderWithRoute("/vote", true);
    expect(screen.getByText("Voting Process Page")).toBeInTheDocument();
  });

  it("renders ElectionTimerSettings page at '/time'", () => {
    renderWithRoute("/time", true, "admin");
    expect(
      screen.getByText("Election Timer Settings Page"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign Out" }),
    ).toBeInTheDocument();
  });

  it("renders Help page at '/help'", () => {
    renderWithRoute("/help");
    expect(screen.getByText("Help Page")).toBeInTheDocument();
  });

  it("renders Results page at '/results'", () => {
    renderWithRoute("/results", true);
    expect(screen.getByText("Results Page")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign Out" }),
    ).toBeInTheDocument();
  });

  it("renders the user dashboard at '/dashboard'", () => {
    renderWithRoute("/dashboard", true);
    expect(screen.getByText("User Dashboard Page")).toBeInTheDocument();
  });

  it("renders an election's statistics at '/:shortLink/statistics'", () => {
    renderWithRoute("/abc12345/statistics", true);
    expect(screen.getByText("Statistics Page")).toBeInTheDocument();
  });

  it("leaves the election manager dashboard to show its own Sign Out button", () => {
    renderWithRoute("/election-manager-dashboard", true);
    expect(
      screen.getByText("Election Manager Dashboard Page"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Sign Out" }),
    ).not.toBeInTheDocument();
  });

  it("renders a Sign Out button on other protected pages for authenticated users", () => {
    renderWithRoute("/results", true);
    const signOutButton = screen.getByRole("button", { name: "Sign Out" });
    expect(screen.getByRole("banner")).toContainElement(signOutButton);
    expect(screen.getByRole("banner")).not.toHaveClass("fixed");
  });

  it("does not render a Sign Out button on protected routes when unauthenticated", () => {
    renderWithRoute("/results");
    expect(
      screen.queryByRole("button", { name: "Sign Out" }),
    ).not.toBeInTheDocument();
  });

  it("does not render a Sign Out button on public pages", () => {
    renderWithRoute("/signin", true);
    expect(
      screen.queryByRole("button", { name: "Sign Out" }),
    ).not.toBeInTheDocument();
  });

  it("renders NotFound page for unknown route", () => {
    renderWithRoute("/some/unknown/path");
    expect(screen.getByText("404 Not Found")).toBeInTheDocument();
  });
});
