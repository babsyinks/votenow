import { render, screen, fireEvent } from "@testing-library/react";
import SignUpStartSocialNote from "features/auth/components/signup/SignUpStartSocialNote";
import { vi } from "vitest";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

describe("SignUpStartSocialNote", () => {
  it("tells users which accounts they can sign in with", () => {
    render(<SignUpStartSocialNote />);

    expect(
      screen.getByText(/have a google, facebook or github account\?/i),
    ).toBeInTheDocument();
  });

  it("navigates to /signin when the link is clicked", () => {
    render(<SignUpStartSocialNote />);

    fireEvent.click(screen.getByRole("button", { name: "sign in with it" }));

    expect(mockNavigate).toHaveBeenCalledWith("/signin");
  });
});
