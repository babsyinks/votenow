import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { persistor, store } from "app/rootReducer";
import SignOutButton from "features/auth/components/SignOutButton";
import styles from "features/auth/components/SignOutButton.module.css";
import { userAuth, userAuthenticated } from "features/auth/userAuthSlice";
import { useAxios } from "hooks/useAxios";
import { vi, type Mock } from "vitest";

vi.mock("hooks/useAxios", () => ({
  useAxios: vi.fn(),
}));

const mockTriggerRequest = vi.fn(() => Promise.resolve());

describe("SignOutButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useAxios as Mock).mockReturnValue({
      triggerRequest: mockTriggerRequest,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("signs out, forgets the saved user and loads the home page from scratch", async () => {
    store.dispatch(userAuthenticated({ role: "user" }));
    await persistor.flush();
    expect(localStorage.getItem("persist:root")).toContain("userAuth");
    const loadPage = vi.fn(() => ({
      savedState: localStorage.getItem("persist:root"),
      // Pages that need a user would send them to sign in if this was false
      isSignedInOnThisPage: userAuth(store.getState()),
    }));
    vi.stubGlobal("location", { replace: loadPage });

    render(<SignOutButton />);
    const signOutButton = screen.getByRole("button", { name: "Sign Out" });
    expect(signOutButton).toHaveClass(styles.button);
    fireEvent.click(signOutButton);

    await waitFor(() => expect(loadPage).toHaveBeenCalledWith("/"));
    expect(mockTriggerRequest).toHaveBeenCalledWith({
      params: { method: "POST", url: "/api/v1/auth/signout" },
    });
    expect(loadPage).toHaveReturnedWith({
      savedState: null,
      isSignedInOnThisPage: true,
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
