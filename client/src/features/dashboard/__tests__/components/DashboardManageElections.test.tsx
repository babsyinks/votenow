import { fireEvent, screen } from "@testing-library/react";
import DashboardManageElections from "features/dashboard/components/DashboardManageElections";

import { renderWithSlowPage } from "@/__tests__/testUtils/renderWithSlowPage";

describe("DashboardManageElections", () => {
  it("shows that the election manager dashboard is loading until it opens", async () => {
    const { openPage } = renderWithSlowPage(
      <DashboardManageElections />,
      "/election-manager-dashboard",
    );
    const link = screen.getByRole("link", { name: "Manage Elections" });
    // global.css shows a spinner in links with this class
    expect(link).not.toHaveClass("pending");

    fireEvent.click(link);
    expect(link).toHaveClass("pending");

    await openPage();
    expect(
      await screen.findByRole("heading", { name: "New page" }),
    ).toBeInTheDocument();
  });
});
