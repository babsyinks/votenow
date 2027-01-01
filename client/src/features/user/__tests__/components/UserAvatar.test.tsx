import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import UserAvatar from "../../components/UserAvatar";

const user = { username: "ada", firstname: "Ada", lastname: "Obi" };

/** jsdom doesn't load pictures, so this says that they have loaded. */
const loadPictures = () => {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(
    300,
  );
};

describe("UserAvatar", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the user's picture instead of their initials", () => {
    loadPictures();
    const { container } = render(
      <UserAvatar user={{ ...user, picture: "ada.webp" }} className="big" />,
    );
    expect(container.querySelector("img")).toHaveAttribute("src", "ada.webp");
    expect(screen.queryByText("AO")).not.toBeInTheDocument();
  });

  it.each([
    ["there is no picture", user, "AO"],
    ["the picture can't load", { ...user, picture: "gone.webp" }, "AO"],
    [
      "there is no name either",
      { username: "ada", firstname: "", lastname: "", picture: null },
      "A",
    ],
  ])("shows initials when %s", (_reason, shownUser, initials) => {
    render(<UserAvatar user={shownUser} className="big" />);
    expect(screen.getByText(initials)).toBeInTheDocument();
  });
});
