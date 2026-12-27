import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAxios } from "hooks/useAxios";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import SignOutButton from "features/auth/components/SignOutButton";
import styles from "features/auth/components/SignOutButton.module.css";
import { vi, type Mock } from "vitest";

vi.mock("react-router-dom", () => ({
  useNavigate: vi.fn(),
}));

vi.mock("react-redux", () => ({
  useDispatch: vi.fn(),
}));

vi.mock("hooks/useAxios", () => ({
  useAxios: vi.fn(),
}));

const mockDispatch = vi.fn();
const mockTriggerRequest = vi.fn(() => Promise.resolve());
const mockNavigate = vi.fn();

describe("SignOutButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useNavigate as Mock).mockReturnValue(mockNavigate);
    (useDispatch as Mock).mockReturnValue(mockDispatch);
    (useAxios as Mock).mockReturnValue({
      triggerRequest: mockTriggerRequest,
    });
  });

  it("sends the sign-out request and clears authentication", async () => {
    render(<SignOutButton />);

    const signOutButton = screen.getByRole("button", { name: "Sign Out" });
    expect(signOutButton).toHaveClass(styles.button);
    fireEvent.click(signOutButton);

    await waitFor(() => {
      expect(mockTriggerRequest).toHaveBeenCalledWith({
        params: { method: "POST", url: "/api/v1/auth/signout" },
      });
      expect(mockDispatch).toHaveBeenCalledWith(userNotAuthenticated());
      expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });
    });
  });

  it("uses the election header button styling when requested", () => {
    render(<SignOutButton variant="election" />);

    expect(screen.getByRole("button", { name: "Sign Out" })).toHaveClass(
      "bg-slateblue",
      "text-white",
    );
    expect(screen.getByRole("button", { name: "Sign Out" })).not.toHaveClass(
      styles.button,
    );
  });

  it.each(["default", "on-dark", "election"] as const)(
    "shows the sign-out icon in the %s variant",
    (variant) => {
      render(<SignOutButton variant={variant} />);

      expect(
        screen.getByRole("button", { name: "Sign Out" }).querySelector("svg"),
      ).toBeInTheDocument();
    },
  );
});
