import { act, fireEvent, render, screen } from "@testing-library/react";
import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import { vi } from "vitest";

const renderRow = (name: string, onConfirm: () => Promise<unknown>) => (
  <DeleteDialog
    trigger={<button type="button">Delete {name}</button>}
    question={`Delete ${name}?`}
    details="It is gone for good."
    confirmLabel="Yes, delete it"
    onConfirm={onConfirm}
  />
);

describe("DeleteDialog", () => {
  it("shows that its own button is busy until the deletion is done", async () => {
    let finish!: () => void;
    const onConfirm = vi.fn(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    render(
      <>
        {renderRow("Ada", onConfirm)}
        {renderRow("Obi", vi.fn())}
      </>,
    );
    const button = screen.getByRole("button", { name: "Delete Ada" });
    const otherButton = screen.getByRole("button", { name: "Delete Obi" });

    fireEvent.click(button);
    fireEvent.click(screen.getByRole("button", { name: "Yes, delete it" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(otherButton).toHaveAttribute("aria-busy", "false");

    await act(async () => finish());
    expect(button).toHaveAttribute("aria-busy", "false");
  });
});
