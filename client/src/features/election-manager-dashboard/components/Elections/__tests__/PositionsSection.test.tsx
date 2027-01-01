import { fireEvent, render, screen } from "@testing-library/react";
import {
  dragOver,
  drop,
  mockRowLayout,
  settle,
} from "features/election-manager-dashboard/__tests__/dragPositions";
import { useState } from "react";
import { vi } from "vitest";

import { PositionsSection } from "../PositionsSection";

const POSITIONS = [
  "President",
  "General Secretary",
  "Treasurer",
  "Librarian",
  "Coach",
];
const onPositionsChange = vi.fn();

const Positions = () => {
  const [positions, setPositions] = useState(POSITIONS);
  return (
    <PositionsSection
      positions={positions}
      ballot={[]}
      onPositionsChange={(changed) => {
        onPositionsChange(changed);
        setPositions(changed);
      }}
    />
  );
};

const listedPositions = () =>
  screen.getAllByRole("listitem").map(({ textContent }) => textContent);

describe("PositionsSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRowLayout();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("drags a position from the top to the bottom, and back up, in one change each", async () => {
    render(<Positions />);
    await dragOver("President", 4);
    expect(onPositionsChange).not.toHaveBeenCalled();
    await drop();

    const [first, ...others] = POSITIONS;
    expect(listedPositions()).toEqual([...others, first]);
    expect(onPositionsChange).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText("President is 5 of 5")).not.toHaveLength(0);

    await dragOver("President", 0);
    await drop();
    expect(listedPositions()).toEqual(POSITIONS);
    expect(onPositionsChange).toHaveBeenCalledTimes(2);
  });

  it("keeps the order when a drag is cancelled", async () => {
    render(<Positions />);
    await dragOver("President", 2);
    fireEvent.keyDown(document, { code: "Escape" });
    await settle();
    expect(screen.getByText("President was not moved")).toBeInTheDocument();
    expect(listedPositions()).toEqual(POSITIONS);
    expect(onPositionsChange).not.toHaveBeenCalled();
  });

  it("changes nothing when a handle is only clicked", async () => {
    render(<Positions />);
    await dragOver("Treasurer", 2);
    await drop();
    expect(listedPositions()).toEqual(POSITIONS);
    expect(onPositionsChange).not.toHaveBeenCalled();
  });

  it("still lets a position be renamed", () => {
    render(<Positions />);
    fireEvent.click(screen.getByLabelText("Rename Librarian"));
    const field = screen.getByLabelText("New name for Librarian");
    fireEvent.change(field, { target: { value: "Archivist" } });
    fireEvent.click(screen.getByLabelText("Save name"));
    expect(listedPositions()[3]).toBe("Archivist");
    expect(screen.getByLabelText("Drag Archivist")).toBeInTheDocument();
  });
});
