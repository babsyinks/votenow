import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  createElection,
  hoursFromNow,
} from "features/election-manager-dashboard/__tests__/testData";
import { useAxios } from "hooks/useAxios";
import { vi } from "vitest";

import { ElectionsOverview } from "../ElectionsOverview";

vi.mock("hooks/useAxios");
vi.mock(
  "embla-carousel-react",
  () => import("features/election-manager-dashboard/__tests__/fakeEmbla"),
);

const live = {
  status: "live",
  startDate: hoursFromNow(-1),
  endDate: hoursFromNow(1),
} as const;
const elections = [
  createElection({
    ...live,
    id: "exec",
    name: "Executive",
    votedCount: 23,
  }),
  createElection({ ...live, id: "library", name: "Library" }),
  createElection({ id: "faculty", name: "Faculty" }),
];

const renderOverview = () => {
  const onSelectElection = vi.fn();
  render(
    <ElectionsOverview
      organization={{ id: "o1", name: "Student Union", description: "" }}
      elections={elections}
      onCreated={vi.fn()}
      onOrganizationChange={vi.fn()}
      onSelectElection={onSelectElection}
    />,
  );
  return onSelectElection;
};

/** The slide in view. The others are inert, which Testing Library doesn't take into account. */
const getSlide = () => {
  const [slide, ...others] = screen
    .getAllByRole("group", { name: /^\d of \d/ })
    .filter((group) => !group.hasAttribute("inert"));
  expect(others).toHaveLength(0);
  return slide;
};
const openTab = (name: string) =>
  userEvent.click(screen.getByRole("tab", { name }));

describe("ElectionsOverview", () => {
  beforeEach(() => {
    vi.mocked(useAxios).mockReturnValue({
      response: null,
      error: null,
      triggerRequest: vi.fn(),
      clearError: vi.fn(),
    });
  });

  it("starts on All, with each election's status counted", () => {
    renderOverview();
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent(
      "All 3",
    );
    expect(
      screen.getAllByRole("tab").map(({ textContent }) => textContent),
    ).toEqual([
      "All 3",
      "Live 2",
      "Upcoming 0",
      "Not scheduled 1",
      "Concluded 0",
    ]);
  });

  it("moves between elections with the arrows, going round at either end", () => {
    renderOverview();
    fireEvent.click(screen.getByRole("button", { name: "Next election" }));
    expect(getSlide()).toHaveAccessibleName("2 of 3: Library");
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous election" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous election" }));
    expect(getSlide()).toHaveAccessibleName("3 of 3: Faculty");
  });

  it("shows only the selected tab's elections, from the first one", async () => {
    renderOverview();
    fireEvent.click(screen.getByRole("button", { name: "Next election" }));
    await openTab("Live 2");
    expect(getSlide()).toHaveAccessibleName("1 of 2: Executive");
    expect(screen.getAllByRole("rowheader").map((r) => r.textContent)).toEqual([
      "Executive",
      "Library",
    ]);
  });

  it("leaves out the arrows when a tab has one election", async () => {
    renderOverview();
    await openTab("Not scheduled 1");
    expect(getSlide()).toHaveAccessibleName("1 of 1: Faculty");
    expect(
      screen.queryByRole("button", { name: "Next election" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Pause previews" }),
    ).not.toBeInTheDocument();
  });

  it("says so when a tab has no elections", async () => {
    renderOverview();
    await openTab("Upcoming 0");
    expect(
      screen.getByText("No elections are waiting to open."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("opens an election from the preview or the table", () => {
    const onSelectElection = renderOverview();
    fireEvent.click(
      within(getSlide()).getByRole("button", { name: "View progress" }),
    );
    expect(onSelectElection).toHaveBeenLastCalledWith(elections[0]);
    fireEvent.click(
      screen.getByRole("button", { name: /Continue setup ?: Faculty/ }),
    );
    expect(onSelectElection).toHaveBeenLastCalledWith(elections[2]);
  });
});
