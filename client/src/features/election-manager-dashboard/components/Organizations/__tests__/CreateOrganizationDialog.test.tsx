import { render, screen } from "@testing-library/react";
import { Toaster } from "features/election-manager-dashboard/components/ui/Sonner";
import { useAxios } from "hooks/useAxios";
import { vi } from "vitest";

import { CreateOrganizationDialog } from "../CreateOrganizationDialog";

vi.mock("hooks/useAxios");

it("says why an organization could not be created", async () => {
  const message = "An organization with this name already exists";
  vi.mocked(useAxios).mockReturnValue({
    response: null,
    error: { message },
    triggerRequest: vi.fn(),
    clearError: vi.fn(),
  });
  render(
    <>
      <Toaster theme="light" />
      <CreateOrganizationDialog
        open
        onOpenChange={vi.fn()}
        onCreateOrganization={vi.fn()}
      />
    </>,
  );

  expect(
    await screen.findByText("Could not create organization"),
  ).toBeInTheDocument();
  expect(screen.getByText(message)).toBeInTheDocument();
});
