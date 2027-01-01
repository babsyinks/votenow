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
import { vi } from "vitest";

import { ElectionDetail } from "../ElectionDetail";

import { writeRichText } from "@/__tests__/testUtils/richTextField";

vi.mock("hooks/useAxios");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const triggerRequest = vi.fn();
const onChange = vi.fn();
const onBack = vi.fn();
const president = {
  position: "President",
  contestants: [createContestant("Ada")],
};

const scheduled = {
  status: "upcoming",
  startDate: hoursFromNow(24),
  endDate: hoursFromNow(48),
} as const;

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
      onBack={onBack}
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

const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

/** Presses a button in the dialog that asks before something is deleted. */
const answer = async (name: string) =>
  fireEvent.click(
    within(await screen.findByRole("alertdialog")).getByRole("button", {
      name,
    }),
  );

const listedPositions = () =>
  within(screen.getByRole("list", { name: "Positions" }))
    .getAllByRole("listitem")
    .map(({ textContent }) => textContent?.replace("1 contestant", ""));

describe("ElectionDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    triggerRequest.mockResolvedValue({});
  });

  it("starts a new election at its positions", () => {
    renderDetail({});
    expect(screen.getByText("0 of 4 steps done")).toBeInTheDocument();
    expect(screen.getByLabelText("New position")).toBeInTheDocument();
  });

  it("saves the dates of an election in the last step", async () => {
    renderDetail({});
    openStep(/Voters/);
    click("Next: schedule");
    expect(
      screen.queryByRole("button", { name: /^Next/ }),
    ).not.toBeInTheDocument();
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
    expect(screen.getByRole("alert")).toHaveTextContent(
      "End date must be after start date",
    );
    expect(triggerRequest).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Voting closes"), {
      target: { value: "2099-01-14T18:00" },
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("only lets a saved schedule be cleared", () => {
    renderDetail({});
    openStep(/Schedule/);
    fireEvent.change(screen.getByLabelText("Voting opens"), {
      target: { value: "2027-01-12T09:00" },
    });
    expect(
      screen.getByRole("button", { name: "Clear schedule" }),
    ).toBeDisabled();
  });

  it("clears the schedule, and waits for the election to reload", async () => {
    let finishReload = () => {};
    onChange.mockReturnValueOnce(
      new Promise<void>((resolve) => (finishReload = resolve)),
    );
    renderDetail(scheduled);
    openStep(/Schedule/);
    expect(screen.getByLabelText("Voting opens")).not.toHaveValue("");
    click("Clear schedule");

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "DELETE",
        url: "/api/v1/timer/cancel",
        data: { electionId: "election-1" },
      },
    });
    expect(screen.getByLabelText("Voting opens")).toHaveValue("");
    expect(screen.getByLabelText("Voting closes")).toHaveValue("");
    const button = screen.getByRole("button", { name: "Clearing..." });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");

    finishReload();
    expect(
      await screen.findByRole("button", { name: "Clear schedule" }),
    ).toHaveAttribute("aria-busy", "false");
  });

  it("keeps the dates when the schedule can't be cleared", async () => {
    triggerRequest.mockResolvedValue(null);
    renderDetail(scheduled);
    openStep(/Schedule/);
    click("Clear schedule");
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Clear schedule" }),
      ).toBeEnabled(),
    );
    expect(triggerRequest).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Voting opens")).not.toHaveValue("");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("shows which positions still need a contestant", () => {
    renderDetail({ ...scheduled, ballot: [president] });
    expect(screen.getByText("3 of 4 steps done")).toBeInTheDocument();

    openStep(/Positions/);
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
    const field = screen.getByLabelText("New position");
    fireEvent.change(field, { target: { value: "president" } });
    click("Add");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This position already exists",
    );
    expect(field).toBeInvalid();
    expect(field).toHaveValue("president");
    expect(screen.getAllByText("President")).toHaveLength(1);

    fireEvent.change(field, { target: { value: "Bursar" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    click("Add");
    expect(listedPositions()).toEqual(["President", "Bursar"]);
    expect(field).toHaveValue("");
  });

  it("says next to a position why it can't be renamed", () => {
    renderDetail({ positions: ["President", "Bursar"] });
    openStep(/Positions/);
    click("Rename Bursar");
    const field = screen.getByLabelText("New name for Bursar");
    fireEvent.change(field, { target: { value: "President" } });
    click("Save name");
    expect(field.closest("form")).toContainElement(screen.getByRole("alert"));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This position already exists",
    );
    expect(screen.getByLabelText("New position")).toBeValid();
    expect(triggerRequest).not.toHaveBeenCalled();

    fireEvent.keyDown(field, { key: "Escape" });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("asks for a contestant's position before saving them", () => {
    renderDetail({ positions: ["President"] });
    openStep(/Contestants/);
    click("Add contestant");
    fireEvent.change(screen.getByLabelText("First name"), {
      target: { value: "Ada" },
    });
    fireEvent.change(screen.getByLabelText("Surname"), {
      target: { value: "Obi" },
    });
    fireEvent.submit(screen.getByLabelText("Surname").closest("form")!);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please fill in all required fields",
    );
    expect(triggerRequest).not.toHaveBeenCalled();
  });

  it("reorders positions, including those with contestants, and saves the order", async () => {
    renderDetail({
      voterCount: 3,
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
    expect(screen.getByText("Treasurer is 1 of 2")).toHaveRole("status");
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

  it("renames a position with contestants, but asks to remove them before deleting it", async () => {
    renderDetail({ ballot: [president], voterCount: 3 });
    openStep(/Positions/);
    click("Delete President");
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(
      "Remove all contestants for this position first",
    );
    await answer("Got it");
    expect(triggerRequest).not.toHaveBeenCalled();

    click("Rename President");
    fireEvent.change(screen.getByLabelText("New name for President"), {
      target: { value: "Chairperson" },
    });
    click("Save name");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "PATCH",
        url: "/api/v1/election/positions",
        data: {
          electionId: "election-1",
          position: "President",
          name: "Chairperson",
        },
      },
    });
  });

  it("deletes a position without contestants once the manager confirms", async () => {
    renderDetail({ ballot: [president], positions: ["President", "Bursar"] });
    openStep(/Positions/);
    click("Delete Bursar");
    await answer("Delete position");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "DELETE",
        url: "/api/v1/election/positions",
        data: { electionId: "election-1", position: "Bursar" },
      },
    });
    expect(listedPositions()).toEqual(["President"]);
  });

  it("edits a contestant, keeping their position and picture", async () => {
    renderDetail({ ballot: [president] });
    openStep(/Contestants/);
    click("Edit Ada Obi");
    const dialog = await screen.findByRole("dialog", { name: "Edit Ada Obi" });
    expect(within(dialog).getByLabelText("Surname")).toHaveValue("Obi");
    fireEvent.change(within(dialog).getByLabelText("First name"), {
      target: { value: " Adaeze " },
    });
    await writeRichText(/^Profile/, "<h3>Education</h3><p>BSc</p>");
    click("Save changes");

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    const { params } = triggerRequest.mock.lastCall?.[0] ?? {};
    expect(params).toMatchObject({
      method: "PATCH",
      url: "/api/v1/election/contestants/contestant-Ada?electionId=election-1",
    });
    expect(Object.fromEntries(params.data)).toEqual({
      firstName: "Adaeze",
      surname: "Obi",
      manifesto: "<p>Better meals</p>",
      profile: "<h3>Education</h3><p>BSc</p>",
      post: "President",
      election_id: "election-1",
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("deletes a contestant once the manager confirms", async () => {
    renderDetail({ ballot: [president] });
    openStep(/Contestants/);
    click("Delete Ada Obi");
    await answer("Delete contestant");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "DELETE",
        url: "/api/v1/election/contestants/contestant-Ada",
        data: { electionId: "election-1" },
      },
    });
  });

  it("renames the election", async () => {
    renderDetail({});
    click("Rename Student Union Election");
    fireEvent.change(await screen.findByLabelText("New name"), {
      target: { value: "Union Election" },
    });
    click("Save name");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "PATCH",
        url: "/api/v1/election/",
        data: { electionId: "election-1", name: "Union Election" },
      },
    });
  });

  it("explains live vote results, and shows them again while voting is open", async () => {
    renderDetail({
      status: "live",
      startDate: hoursFromNow(-1),
      endDate: hoursFromNow(5),
      showLiveResults: false,
    });
    click("Settings for Student Union Election");
    const setting = await screen.findByRole("switch", {
      name: "Show live vote results",
    });
    expect(setting).not.toBeChecked();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    click("About live vote results");
    const explanation = await screen.findByRole("tooltip");
    expect(explanation).toHaveTextContent(
      /On: voters see the total votes cast .*Off: total votes cast, votes and vote percent all stay hidden/,
    );
    // The dialog scrolls, so it would cut off an explanation inside it.
    expect(screen.getByRole("dialog")).not.toContainElement(explanation);

    fireEvent.click(setting);
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "PATCH",
        url: "/api/v1/election/settings",
        data: { electionId: "election-1", showLiveResults: true },
      },
    });
  });

  it("leaves the election once it is deleted, and stays when it can't be", async () => {
    renderDetail({ ballot: [president], voterCount: 3 });
    triggerRequest.mockResolvedValueOnce(null);
    click("Delete Student Union Election");
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(
      "Its organization is kept.",
    );
    await answer("Delete election");
    await waitFor(() => expect(triggerRequest).toHaveBeenCalledTimes(1));
    expect(onBack).not.toHaveBeenCalled();

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Delete Student Union Election" }),
      ).toBeEnabled(),
    );
    click("Delete Student Union Election");
    await answer("Delete election");
    await waitFor(() => expect(onBack).toHaveBeenCalledTimes(1));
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
    expect(
      screen.queryByRole("button", { name: /^(Edit|Delete) Ada Obi/ }),
    ).not.toBeInTheDocument();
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
