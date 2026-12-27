import { act, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { vi } from "vitest";

import App from "../App";

vi.mock("routes/AppRoutes", () => ({ default: () => <p>Page</p> }));

describe("App", () => {
  it("shows toast messages triggered from any page", async () => {
    render(<App />);

    act(() => {
      toast.error("Could not create organization");
    });

    expect(
      await screen.findByText("Could not create organization"),
    ).toBeInTheDocument();
  });
});
