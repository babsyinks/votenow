import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import userAuthReducer, {
  userAuthenticated,
} from "features/auth/userAuthSlice";
import ResultsHeader from "features/results/components/ResultsHeader";
import { useAxios } from "hooks/useAxios";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

vi.mock("hooks/useAxios");

const triggerRequest = vi.fn();

const renderHeader = (role?: string, canManageElections?: boolean) => {
  vi.mocked(useAxios).mockReturnValue({
    response: canManageElections === undefined ? null : { canManageElections },
    error: null,
    triggerRequest,
    clearError: vi.fn(),
  });
  const store = configureStore({ reducer: { userAuth: userAuthReducer } });
  if (role) store.dispatch(userAuthenticated({ role }));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/abc12345/results"]}>
        <ResultsHeader />
      </MemoryRouter>
    </Provider>,
  );
};

const getLinks = () =>
  screen
    .getAllByRole("link")
    .map((link) => [
      link.getAttribute("aria-label") ?? link.textContent,
      link.getAttribute("href"),
    ]);

const HOMEPAGE = ["VoteNow homepage", "/"];

describe("ResultsHeader", () => {
  beforeEach(() => triggerRequest.mockClear());

  it("leads voters to the homepage and their dashboard", () => {
    renderHeader("user", false);
    expect(getLinks()).toEqual([HOMEPAGE, ["My Dashboard", "/dashboard"]]);
    expect(
      screen.getByRole("button", { name: "Sign Out" }),
    ).toBeInTheDocument();
  });

  it("also leads election managers to the election manager dashboard", () => {
    renderHeader("user", true);
    expect(triggerRequest).toHaveBeenCalledWith({
      params: { method: "GET", url: "/api/v1/dashboard/management-access" },
    });
    expect(getLinks()).toEqual([
      HOMEPAGE,
      ["My Dashboard", "/dashboard"],
      ["Manage Elections", "/election-manager-dashboard"],
    ]);
  });

  it("leads admins to the admin dashboard", () => {
    renderHeader("admin", false);
    expect(getLinks()).toEqual([HOMEPAGE, ["Admin Dashboard", "/admin"]]);
  });

  it("still leads to the dashboard while it isn't known who manages elections", () => {
    renderHeader("user");
    expect(getLinks()).toEqual([HOMEPAGE, ["My Dashboard", "/dashboard"]]);
  });

  it("only has the logo for voters without an account", () => {
    renderHeader();
    expect(getLinks()).toEqual([HOMEPAGE]);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(triggerRequest).not.toHaveBeenCalled();
  });
});
