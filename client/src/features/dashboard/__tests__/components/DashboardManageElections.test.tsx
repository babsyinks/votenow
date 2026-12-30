import { act, fireEvent, render, screen } from "@testing-library/react";
import DashboardManageElections from "features/dashboard/components/DashboardManageElections";
import { createMemoryRouter, RouterProvider } from "react-router-dom";

describe("DashboardManageElections", () => {
  it("shows that the election manager dashboard is loading until it opens", async () => {
    let finishLoading!: () => void;
    const page = new Promise<{ Component: () => JSX.Element }>((resolve) => {
      finishLoading = () => resolve({ Component: () => <h1>Elections</h1> });
    });
    const router = createMemoryRouter([
      { path: "/", element: <DashboardManageElections /> },
      { path: "/election-manager-dashboard", lazy: () => page },
    ]);
    render(<RouterProvider router={router} useTransitions={false} />);
    const link = screen.getByRole("link", { name: "Manage Elections" });
    // global.css shows a spinner in links with this class
    expect(link).not.toHaveClass("pending");

    fireEvent.click(link);
    expect(link).toHaveClass("pending");

    await act(async () => finishLoading());
    expect(
      await screen.findByRole("heading", { name: "Elections" }),
    ).toBeInTheDocument();
  });
});
