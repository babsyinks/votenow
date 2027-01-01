import { vi } from "vitest";

import { createPositionEditor } from "../positionEditor";

const createEditor = (positions: string[]) => {
  const onChange = vi.fn();
  const onProblem = vi.fn();
  const editor = createPositionEditor({ positions, onChange });
  return {
    ...editor,
    add: (name: string) => editor.add(name, onProblem),
    rename: (position: string, name: string) =>
      editor.rename(position, name, onProblem),
    onChange,
    onProblem,
  };
};

describe("createPositionEditor", () => {
  it("adds, renames and removes positions without moving the others", () => {
    const editor = createEditor(["President", "Time Keeper", "Treasurer"]);
    expect(editor.add("Librarian")).toBe(true);
    expect(editor.onChange).toHaveBeenLastCalledWith([
      "President",
      "Time Keeper",
      "Treasurer",
      "Librarian",
    ]);
    expect(editor.rename("Time Keeper", "Timekeeper")).toBe(true);
    expect(editor.onChange).toHaveBeenLastCalledWith(
      ["President", "Timekeeper", "Treasurer"],
      { position: "Time Keeper", newName: "Timekeeper" },
    );
    editor.remove("Time Keeper");
    expect(editor.onChange).toHaveBeenLastCalledWith(
      ["President", "Treasurer"],
      { position: "Time Keeper" },
    );
    expect(editor.onProblem).not.toHaveBeenCalled();
  });

  it("refuses names that are empty or taken, however they are capitalized", () => {
    const editor = createEditor(["President", "Treasurer"]);
    expect(editor.add("")).toBe(false);
    expect(editor.onProblem).toHaveBeenLastCalledWith(
      "Position name cannot be empty",
    );
    expect(editor.add("PRESIDENT")).toBe(false);
    expect(editor.rename("Treasurer", "president")).toBe(false);
    expect(editor.onProblem).toHaveBeenLastCalledWith(
      "This position already exists",
    );
    expect(editor.onChange).not.toHaveBeenCalled();
  });

  it("lets a position's own capitalization be changed", () => {
    const editor = createEditor(["time keeper"]);
    expect(editor.rename("time keeper", "Time Keeper")).toBe(true);
    expect(editor.onChange).toHaveBeenCalledWith(["Time Keeper"], {
      position: "time keeper",
      newName: "Time Keeper",
    });
  });

  it("changes nothing when a position keeps its name", () => {
    const editor = createEditor(["Treasurer"]);
    expect(editor.rename("Treasurer", "Treasurer")).toBe(true);
    expect(editor.onChange).not.toHaveBeenCalled();
  });

  it("moves a position one place at a time, and no further than the ends", () => {
    const editor = createEditor([
      "General Secretary",
      "Treasurer",
      "President",
    ]);
    expect(editor.move("President", -1)).toBe("President is 2 of 3");
    expect(editor.onChange).toHaveBeenLastCalledWith([
      "General Secretary",
      "President",
      "Treasurer",
    ]);
    expect(editor.move("General Secretary", 1)).toBe(
      "General Secretary is 2 of 3",
    );
    expect(editor.onChange).toHaveBeenLastCalledWith([
      "Treasurer",
      "General Secretary",
      "President",
    ]);

    editor.onChange.mockClear();
    expect(editor.move("General Secretary", -1)).toBe(
      "General Secretary is 1 of 3",
    );
    expect(editor.move("President", 1)).toBe("President is 3 of 3");
    expect(editor.onChange).not.toHaveBeenCalled();
  });

  it("moves a position anywhere on the list in one change", () => {
    const editor = createEditor(["President", "Treasurer", "Librarian"]);
    expect(editor.moveTo("President", 2)).toBe("President is 3 of 3");
    expect(editor.onChange).toHaveBeenLastCalledWith([
      "Treasurer",
      "Librarian",
      "President",
    ]);
    expect(editor.moveTo("Librarian", 0)).toBe("Librarian is 1 of 3");
    expect(editor.onChange).toHaveBeenLastCalledWith([
      "Librarian",
      "President",
      "Treasurer",
    ]);

    editor.onChange.mockClear();
    expect(editor.moveTo("Treasurer", 1)).toBe("Treasurer is 2 of 3");
    expect(editor.onChange).not.toHaveBeenCalled();
  });

  it("offers only the common positions that aren't listed yet", () => {
    const { commonPositions } = createEditor(["vice president"]);
    expect(commonPositions).toContain("President");
    expect(commonPositions).not.toContain("Vice President");
  });
});
