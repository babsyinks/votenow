import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ElectionSettings } from "features/election-manager-dashboard/types/election.type";
import { useState } from "react";
import { vi } from "vitest";

import { ElectionSettingsDialog } from "../ElectionSettingsDialog";

const FIELD = "Countdown to vote submission";
const onSave = vi.fn();
let canSave: boolean;

/** Keeps the settings like a dashboard does: they change once the server has answered. */
const Dashboard = ({ initial }: { initial: Partial<ElectionSettings> }) => {
  const [settings, setSettings] = useState<ElectionSettings>({
    showLiveResults: true,
    allowVoteCancelling: false,
    voteCountdownSeconds: 5,
    ...initial,
  });

  const save = async (changed: Partial<ElectionSettings>) => {
    onSave(changed);
    await Promise.resolve();
    if (canSave) setSettings((others) => ({ ...others, ...changed }));
  };

  return (
    <ElectionSettingsDialog
      trigger={<button type="button">Settings</button>}
      electionName="Student Union Election"
      settings={settings}
      onSave={save}
    />
  );
};

const open = (initial: Partial<ElectionSettings> = {}) => {
  render(<Dashboard initial={initial} />);
  fireEvent.click(screen.getByRole("button", { name: "Settings" }));
};

const cancelling = () =>
  screen.getByRole("switch", { name: "Enable vote cancelling" });

const field = () => screen.getByRole("spinbutton", { name: FIELD });

/** Types a number and leaves the field. */
const enter = async (value: string) => {
  fireEvent.change(field(), { target: { value } });
  await act(async () => void fireEvent.blur(field()));
};

describe("ElectionSettingsDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    canSave = true;
  });

  it("asks for a countdown only while vote cancelling is on, starting at 5", async () => {
    open();
    expect(cancelling()).not.toBeChecked();
    expect(screen.queryByLabelText(FIELD)).not.toBeInTheDocument();

    await act(async () => void fireEvent.click(cancelling()));
    expect(onSave).toHaveBeenLastCalledWith({ allowVoteCancelling: true });
    expect(field()).toHaveValue(5);
    expect(field()).toHaveAccessibleDescription("seconds");

    await act(async () => void fireEvent.click(cancelling()));
    expect(onSave).toHaveBeenLastCalledWith({ allowVoteCancelling: false });
    expect(screen.queryByLabelText(FIELD)).not.toBeInTheDocument();
  });

  it.each([
    ["About vote cancelling", /On: .*counts down.*Off: a vote is submitted/],
    [
      "About the countdown to vote submission",
      /How many seconds.*from 3 to 30 seconds.*empty, it is 5 seconds/,
    ],
  ])("explains itself: %s", async (name, explanation) => {
    open({ allowVoteCancelling: true });
    fireEvent.click(screen.getByRole("button", { name }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent(explanation);
  });

  it("saves a new countdown once the manager leaves the field or presses Enter", async () => {
    open({ allowVoteCancelling: true });
    fireEvent.change(field(), { target: { value: "3" } });
    fireEvent.change(field(), { target: { value: "30" } });
    expect(onSave).not.toHaveBeenCalled();
    await act(async () => void fireEvent.keyDown(field(), { key: "Enter" }));
    expect(onSave.mock.calls).toEqual([[{ voteCountdownSeconds: 30 }]]);

    await enter("3");
    expect(onSave).toHaveBeenLastCalledWith({ voteCountdownSeconds: 3 });
    expect(field()).toHaveValue(3);
    await enter("3");
    expect(onSave).toHaveBeenCalledTimes(2);
  });

  it.each(["2", "31", "4.5", "-5"])(
    "refuses a countdown of %s seconds until it is corrected",
    async (value) => {
      open({ allowVoteCancelling: true });
      await enter(value);
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Enter a whole number from 3 to 30",
      );
      expect(field()).toBeInvalid();
      expect(onSave).not.toHaveBeenCalled();

      await enter("10");
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(onSave).toHaveBeenCalledWith({ voteCountdownSeconds: 10 });
    },
  );

  it("goes back to 5 seconds when the field is left empty", async () => {
    open({ allowVoteCancelling: true, voteCountdownSeconds: 12 });
    await enter("");
    expect(onSave).toHaveBeenCalledWith({ voteCountdownSeconds: 5 });
    expect(field()).toHaveValue(5);
  });

  it("saves both when a switch is clicked right after typing a number", async () => {
    open({ allowVoteCancelling: true });
    fireEvent.change(field(), { target: { value: "8" } });
    await act(async () => {
      fireEvent.blur(field());
      fireEvent.click(cancelling());
    });
    expect(onSave.mock.calls).toEqual([
      [{ voteCountdownSeconds: 8 }],
      [{ allowVoteCancelling: false }],
    ]);
    await act(async () => void fireEvent.click(cancelling()));
    expect(field()).toHaveValue(8);
  });

  it("shows the saved countdown again when a new one can't be saved", async () => {
    canSave = false;
    open({ allowVoteCancelling: true, voteCountdownSeconds: 12 });
    await enter("20");
    expect(onSave).toHaveBeenCalledWith({ voteCountdownSeconds: 20 });
    expect(field()).toHaveValue(12);
  });
});
