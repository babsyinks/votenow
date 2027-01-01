import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import userAuthReducer, {
  userAuthenticated,
} from "features/auth/userAuthSlice";
import AdminLayout from "layout/AdminLayout";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const renderLayout = (role: string) => {
  const store = configureStore({ reducer: { userAuth: userAuthReducer } });
  store.dispatch(userAuthenticated({ role }));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/admin/users"]}>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/admin/users" element={<p>Users page</p>} />
          </Route>
          <Route path="/" element={<p>Home</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

describe("AdminLayout", () => {
  it("sends people who aren't admins to the home page", () => {
    renderLayout("user");
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.queryByText("Users page")).not.toBeInTheDocument();
  });

  it("shows the sidebar beside the page and marks the open page", () => {
    renderLayout("admin");
    expect(screen.getByText("Users page")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign Out" }),
    ).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["VoteNow", "/"],
      ["Admin dashboard", "/admin"],
      ["Manage users", "/admin/users"],
      ["Manage organizations", "/admin/organizations"],
      ["Manage elections", "/admin/elections"],
      ["Voting page", "/vote"],
      ["Election schedule", "/time"],
      ["Home page", "/"],
    ]);
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
      "Manage users",
    );
  });
});
