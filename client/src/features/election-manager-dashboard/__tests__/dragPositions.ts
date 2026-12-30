import { act, fireEvent, screen } from "@testing-library/react";
import { vi } from "vitest";

const ROW_HEIGHT = 60;

const getRows = () => Array.from(screen.getByLabelText("Positions").children);

/** Places the rows below each other, because jsdom has no layout. Undo it after the test. */
export const mockRowLayout = () =>
  vi
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: Element) {
      const rows = getRows();
      if (this.tagName === "OL") {
        return new DOMRect(0, 0, 600, rows.length * ROW_HEIGHT);
      }
      const index = rows.findIndex((row) => row.contains(this));
      return new DOMRect(0, Math.max(index, 0) * ROW_HEIGHT, 600, ROW_HEIGHT);
    });

/** Lets the list follow the last movement. After a drag, it ignores clicks for 50 ms. */
export const settle = () =>
  act(() => new Promise((done) => setTimeout(done, 60)));

/** Picks a position up and holds it over the row at an index, without dropping it. */
export const dragOver = async (position: string, index: number) => {
  const handle = screen.getByLabelText(`Drag ${position}`);
  const start = getRows().findIndex((row) => row.contains(handle));
  const pointer = { isPrimary: true, button: 0, clientX: 10 };
  fireEvent.pointerDown(handle, {
    ...pointer,
    clientY: start * ROW_HEIGHT + 10,
  });
  await settle();
  fireEvent.pointerMove(document, {
    ...pointer,
    clientY: index * ROW_HEIGHT + 10,
  });
  await settle();
};

export const drop = async () => {
  fireEvent.pointerUp(document);
  await settle();
};
