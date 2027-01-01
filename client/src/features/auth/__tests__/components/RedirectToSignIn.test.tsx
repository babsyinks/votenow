import { act, render, screen } from "@testing-library/react";
import RedirectToSignIn from "features/auth/components/RedirectToSignIn";
import {
  createMemoryRouter,
  RouterProvider,
  useLocation,
  useNavigation,
  type To,
} from "react-router-dom";
import { vi } from "vitest";

/** Renders again whenever a navigation starts, as pages in the app do. */
const PrivatePage = () => {
  useNavigation();
  return <RedirectToSignIn />;
};

const SignIn = () => <p>{`Sign in, from ${useLocation().state?.from}`}</p>;

describe("RedirectToSignIn", () => {
  it("redirects once while the sign-in page loads, and remembers the page", async () => {
    let finishLoading = () => {};
    const signInPage = new Promise<{ Component: typeof SignIn }>((resolve) => {
      finishLoading = () => resolve({ Component: SignIn });
    });
    const router = createMemoryRouter(
      [
        { path: "/dashboard", Component: PrivatePage },
        { path: "/signin", lazy: () => signInPage },
      ],
      { initialEntries: ["/dashboard"] },
    );
    const startNavigation = router.navigate;
    const navigate = vi.spyOn(router, "navigate");
    // Stops after a few, so that endless redirects fail this test instead of hanging it
    navigate.mockImplementation(async (...args: unknown[]) => {
      const [to, options] = args as [To, { state: unknown }];
      if (navigate.mock.calls.length < 5) await startNavigation(to, options);
    });

    render(<RouterProvider router={router} useTransitions={false} />);
    // Time for a second redirect, if there was one
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(navigate).toHaveBeenCalledTimes(1);

    finishLoading();
    expect(
      await screen.findByText("Sign in, from /dashboard"),
    ).toBeInTheDocument();
  });
});
