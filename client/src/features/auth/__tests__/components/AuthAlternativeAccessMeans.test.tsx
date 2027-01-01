import { fireEvent, render, screen } from "@testing-library/react";
import AuthAlternativeAccessMeans from "features/auth/components/AuthAlternativeAccessMeans";
import { MemoryRouter } from "react-router-dom";

import { renderWithSlowPage } from "@/__tests__/testUtils/renderWithSlowPage";

describe("AuthAlternativeAccessMeans", () => {
  it("shows the question before the button", () => {
    render(
      <AuthAlternativeAccessMeans
        question="Don't have an account?"
        btnLabel="Sign Up"
        route="/signup-start"
      />,
      { wrapper: MemoryRouter },
    );

    const button = screen.getByRole("button", { name: "Sign Up" });
    expect(button).toHaveClass(
      "text-blueviolet-mute td-none-with-hover fw-500 bg-transparent",
    );
    expect(button.parentElement).toHaveTextContent(
      "Don't have an account? Sign Up",
    );
  });

  it("shows only the button when there is no question", () => {
    render(<AuthAlternativeAccessMeans btnLabel="Sign In" route="/signin" />, {
      wrapper: MemoryRouter,
    });

    const button = screen.getByRole("button", { name: "Sign In" });
    expect(button.parentElement).toHaveTextContent(/^Sign In$/);
  });

  it("shows that the page is loading until it opens", async () => {
    const { openPage } = renderWithSlowPage(
      <AuthAlternativeAccessMeans btnLabel="Sign In" route="/signin" />,
      "/signin",
    );
    const button = screen.getByRole("button", { name: "Sign In" });
    expect(button).toBeEnabled();

    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");

    await openPage();
    expect(
      await screen.findByRole("heading", { name: "New page" }),
    ).toBeInTheDocument();
  });
});
