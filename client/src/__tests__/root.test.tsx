import { act, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { toast } from "sonner";

import Root, { HydrateFallback } from "../root";

describe("Root", () => {
  it("shows toast messages triggered from any page", async () => {
    const router = createMemoryRouter([
      { Component: Root, children: [{ index: true, element: <p>Page</p> }] },
    ]);
    render(<RouterProvider router={router} />);
    expect(screen.getByText("Page")).toBeInTheDocument();

    act(() => {
      toast.error("Could not create organization");
    });

    expect(
      await screen.findByText("Could not create organization"),
    ).toBeInTheDocument();
  });
});

describe("HydrateFallback", () => {
  it("tells people without JavaScript that the app needs it", () => {
    const { container } = render(<HydrateFallback />);
    expect(container.querySelector("noscript")).toHaveTextContent(
      "You need to enable JavaScript to run this app.",
    );
  });
});
