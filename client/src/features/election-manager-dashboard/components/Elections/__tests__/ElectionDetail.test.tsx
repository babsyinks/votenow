import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import {
  createContestant,
  createElection,
  hoursFromNow,
} from "features/election-manager-dashboard/__tests__/testData";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { useAxios } from "hooks/useAxios";
import { toast } from "sonner";
import { vi } from "vitest";

import { ElectionDetail } from "../ElectionDetail";

vi.mock("hooks/useAxios");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const triggerRequest = vi.fn();
const onChange = vi.fn();
const president = {
  position: "President",
  contestants: [createContestant("Ada")],
};

const renderDetail = (
  overrides: Partial<Election>,
  response: unknown = null,
) => {
  vi.mocked(useAxios).mockReturnValue({
    response,
    error: null,
    triggerRequest,
    clearError: vi.fn(),
  });
  render(
    <ElectionDetail
      election={createElection(overrides)}
      onChange={onChange}
      onBack={vi.fn()}
    />,
  );
};

const openStep = (name: RegExp) =>
  fireEvent.click(
    within(screen.getByRole("navigation", { name: "Setup steps" })).getByRole(
      "button",
      { name },
    ),
  );

const listedPositions = () =>
  within(screen.getByRole("list", { name: "Positions" }))
    .getAllByRole("listitem")
    .map(({ textContent }) => textContent?.replace("Has contestants", ""));

describe("ElectionDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    triggerRequest.mockResolvedValue({});
  });

  it("starts a new election at its schedule and saves the dates", async () => {
    renderDetail({});
    expect(screen.getByText("0 of 4 steps done")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Voting opens"), {
      target: { value: "2027-01-12T09:00" },
    });
    fireEvent.change(screen.getByLabelText("Voting closes"), {
      target: { value: "2027-01-14T18:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save schedule" }));

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "POST",
        url: "/api/v1/timer/set",
        data: {
          electionId: "election-1",
          startDate: new Date("2027-01-12T09:00").toISOString(),
          endDate: new Date("2027-01-14T18:00").toISOString(),
        },
      },
    });
  });

  it("does not save a schedule that ends before it starts", () => {
    renderDetail({
      startDate: hoursFromNow(5),
      endDate: hoursFromNow(2),
      status: "upcoming",
    });
    openStep(/Schedule/);
    fireEvent.click(screen.getByRole("button", { name: "Save schedule" }));
    expect(toast.error).toHaveBeenCalledWith(
      "End date must be after start date",
    );
    expect(triggerRequest).not.toHaveBeenCalled();
  });

  it("shows which positions still need a contestant", () => {
    renderDetail({
      status: "upcoming",
      startDate: hoursFromNow(24),
      endDate: hoursFromNow(48),
      ballot: [president],
    });
    expect(screen.getByText("3 of 4 steps done")).toBeInTheDocument();

    openStep(/Positions/);
    expect(
      screen.queryByRole("button", { name: "Remove President" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add Treasurer" }));
    expect(screen.getByText("2 of 4 steps done")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next: contestants" }));
    expect(
      screen.getByText("No contestants yet for: Treasurer"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("rowheader", { name: "Ada Obi" }),
    ).toBeInTheDocument();
  });

  it("does not list the same position twice", () => {
    renderDetail({ ballot: [president] });
    openStep(/Positions/);
    fireEvent.change(screen.getByLabelText("New position"), {
      target: { value: "president" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(toast.error).toHaveBeenCalledWith("This position already exists");
    expect(screen.getAllByText("President")).toHaveLength(1);
  });

  it("reorders positions, including those with contestants, and saves the order", async () => {
    renderDetail({
      ballot: [
        president,
        { position: "Treasurer", contestants: [createContestant("Ben")] },
      ],
    });
    openStep(/Positions/);
    const up = screen.getByRole("button", { name: "Move Treasurer up" });
    up.focus();
    fireEvent.click(up);

    expect(listedPositions()).toEqual(["Treasurer", "President"]);
    expect(screen.getByRole("status")).toHaveTextContent("Treasurer is 1 of 2");
    const movedUp = screen.getByRole("button", { name: "Move Treasurer up" });
    expect(movedUp).toHaveFocus();
    expect(movedUp).toHaveAttribute("aria-disabled", "true");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "PUT",
        url: "/api/v1/election/positions/order",
        data: {
          electionId: "election-1",
          positions: ["Treasurer", "President"],
        },
      },
    });

    fireEvent.click(movedUp);
    expect(listedPositions()).toEqual(["Treasurer", "President"]);
    expect(triggerRequest).toHaveBeenCalledTimes(1);
  });

  it("asks for positions before contestants", () => {
    renderDetail({});
    openStep(/Contestants/);
    fireEvent.click(screen.getByRole("button", { name: "Add positions" }));
    expect(screen.getByLabelText("New position")).toBeInTheDocument();
  });

  it("shows how a live election is going, without saying who leads", () => {
    renderDetail({
      status: "live",
      startDate: hoursFromNow(-1),
      endDate: hoursFromNow(48.1),
      ballot: [president],
      votedCount: 23,
    });
    expect(screen.getByText("people voted so far")).toBeInTheDocument();
    expect(screen.getByText("2 days")).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /^Ballot for/ }),
    ).toHaveTextContent("Ada Obi");
    expect(triggerRequest).not.toHaveBeenCalled();
  });

  it("ranks a concluded election's contestants by their votes", () => {
    renderDetail(
      {
        status: "concluded",
        startDate: hoursFromNow(-9),
        endDate: hoursFromNow(-1),
        votedCount: 3,
      },
      {
        electionData: [
          {
            position: "President",
            positionVotes: ["u1", "u2", "u3"],
            contestants: [
              { ...createContestant("Ada"), votes: ["u1"] },
              { ...createContestant("Ben"), votes: ["u2", "u3"] },
            ],
          },
        ],
      },
    );
    expect(
      screen.getAllByRole("listitem").map(({ textContent }) => textContent),
    ).toEqual([
      expect.stringContaining("Ben Obi2 votes (67%)"),
      expect.stringContaining("Ada Obi1 vote (33%)"),
    ]);
    expect(
      screen.queryByRole("button", { name: "Copy voting link" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Results page" })).toHaveAttribute(
      "href",
      "https://vote.example/short123/results",
    );
  });
});
