import { render, screen } from "@testing-library/react";
import { useAxios } from "hooks/useAxios";
import { vi } from "vitest";

import { CreateOrganizationDialog } from "../CreateOrganizationDialog";

vi.mock("hooks/useAxios");

it("says in the form why an organization could not be created", () => {
  const message = "An organization with this name already exists";
  vi.mocked(useAxios).mockReturnValue({
    response: null,
    error: { message },
    triggerRequest: vi.fn(),
    clearError: vi.fn(),
  });
  render(
    <CreateOrganizationDialog
      open
      onOpenChange={vi.fn()}
      onCreateOrganization={vi.fn()}
    />,
  );

  const button = screen.getByRole("button", { name: "Create Organization" });
  expect(button.closest("form")).toContainElement(screen.getByRole("alert"));
  expect(screen.getByRole("alert")).toHaveTextContent(message);
});
