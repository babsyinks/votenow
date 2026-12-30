import { fireEvent, render, screen } from "@testing-library/react";
import ChoiceTabs from "features/results/components/ChoiceTabs";
import { vi } from "vitest";

const setup = (currentIndex = 0) => {
  const setCurrentIndex = vi.fn();
  render(
    <ChoiceTabs
      label="Positions"
      choices={["President", "Vice President", "Secretary"]}
      currentIndex={currentIndex}
      setCurrentIndex={setCurrentIndex}
    />,
  );
  return setCurrentIndex;
};

describe("ChoiceTabs", () => {
  it("has a button for each choice", () => {
    setup();
    expect(
      screen.getAllByRole("button").map(({ textContent }) => textContent),
    ).toEqual(["President", "Vice President", "Secretary"]);
  });

  it("only marks the current choice", () => {
    setup(2);
    expect(screen.getAllByRole("button", { pressed: true })).toEqual([
      screen.getByRole("button", { name: "Secretary" }),
    ]);
  });

  it("chooses what a button stands for when it is clicked", () => {
    const setCurrentIndex = setup();
    fireEvent.click(screen.getByRole("button", { name: "Vice President" }));
    expect(setCurrentIndex).toHaveBeenCalledWith(1);
  });
});
