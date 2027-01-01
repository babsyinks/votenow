import { fireEvent, render, screen } from "@testing-library/react";
import { BlockProps } from "components/ui/Block";
import ContestantPicture from "features/election/components/contestant/info/ContestantPicture";
import { vi } from "vitest";

vi.mock("../ContestantPicture.module.css", () => ({
  default: {
    "contestant-picture-wrapper": "contestant-picture-wrapper",
    "contestant-picture": "contestant-picture",
    "contestant-picture-full": "contestant-picture-full",
  },
}));

vi.mock("components/ui/Block", () => ({
  default: (props: BlockProps) => (
    <div data-testid="contestant-picture-wrapper" {...props}></div>
  ),
}));

describe("ContestantPicture", () => {
  const pictureUrl = "https://example.com/image.jpg";

  it("renders the image with the correct src and alt", () => {
    render(<ContestantPicture picture={pictureUrl} />);
    const img = screen.getByRole("img", { name: /contestant/i });

    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", pictureUrl);
    expect(img).toHaveAttribute("alt", "contestant");
  });

  it("applies the default styling class to the wrapper", () => {
    render(<ContestantPicture picture={pictureUrl} />);
    const wrapper = screen.getByTestId("contestant-picture-wrapper");
    expect(wrapper).toHaveClass("contestant-picture-wrapper");
  });

  it("applies the correct image class when showFullPicture is true", () => {
    render(<ContestantPicture picture={pictureUrl} showFullPicture />);
    const img = screen.getByRole("img", { name: /contestant/i });

    expect(img).toHaveClass("contestant-picture");
    expect(img).toHaveClass("contestant-picture-full");
  });

  it("does not apply the full picture class when showFullPicture is false", () => {
    render(<ContestantPicture picture={pictureUrl} showFullPicture={false} />);
    const img = screen.getByRole("img", { name: /contestant/i });

    expect(img).toHaveClass("contestant-picture");
    expect(img).not.toHaveClass("contestant-picture-full");
  });

  it("shows an avatar in the same size when there is no picture", () => {
    const { container } = render(<ContestantPicture picture="" />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveClass("contestant-picture");
  });

  it("shows an avatar when the picture can't load, until there is another one", () => {
    const { container, rerender } = render(
      <ContestantPicture picture={pictureUrl} />,
    );
    expect(container.querySelector("svg")).not.toBeInTheDocument();

    fireEvent.error(screen.getByRole("img"));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();

    rerender(<ContestantPicture picture="https://example.com/new.jpg" />);
    expect(screen.getByRole("img")).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeInTheDocument();
  });
});
