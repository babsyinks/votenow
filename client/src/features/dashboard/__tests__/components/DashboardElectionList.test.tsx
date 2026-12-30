import { fireEvent, screen } from "@testing-library/react";
import DashboardElectionList from "features/dashboard/components/DashboardElectionList";
import type { DashboardSection } from "features/dashboard/types/dashboardTypes";
import { Vote } from "lucide-react";
import { vi } from "vitest";

import { renderWithSlowPage } from "@/__tests__/testUtils/renderWithSlowPage";

const row = (name: string) => ({
  id: name,
  name,
  details: "Student Union",
  tag: "Open",
  to: `/${name}-link/vote`,
});

const section: DashboardSection = {
  key: "active",
  title: "Active elections",
  icon: Vote,
  caption: "elections in progress",
  hint: "Select an election to vote",
  isLive: true,
  rows: [row("execs"), row("reps")],
};

describe("DashboardElectionList", () => {
  it("shows that the selected election is loading until it opens", async () => {
    const { openPage } = renderWithSlowPage(
      <DashboardElectionList section={section} onClose={vi.fn()} />,
      "/:shortLink/vote",
    );
    const execs = screen.getByRole("link", { name: /execs/ });

    fireEvent.click(execs);
    // global.css shows a spinner in links with this class
    expect(execs).toHaveClass("pending");
    expect(screen.getByRole("link", { name: /reps/ })).not.toHaveClass(
      "pending",
    );

    await openPage();
    expect(
      await screen.findByRole("heading", { name: "New page" }),
    ).toBeInTheDocument();
  });
});
