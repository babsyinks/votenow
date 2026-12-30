import { fireEvent, render, screen } from "@testing-library/react";
import BrandLogo from "components/ui/BrandLogo";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";

describe("BrandLogo", () => {
  it("shows the logo and the name, announcing the name once", () => {
    const { container } = render(<BrandLogo size={64} />, {
      wrapper: MemoryRouter,
    });

    const logo = screen.getByRole("img", { name: "VoteNow" });
    expect(logo).toHaveAttribute("width", "64");
    expect(container).toHaveTextContent("VoteNow");
    expect(screen.getByText("Now").parentElement).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("opens the top of the homepage when clicked", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockReturnValue();
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route path="/" element={<h1>Homepage</h1>} />
          <Route path="/dashboard" element={<BrandLogo />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "VoteNow homepage" }));

    expect(
      screen.getByRole("heading", { name: "Homepage" }),
    ).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    scrollTo.mockRestore();
  });
});
