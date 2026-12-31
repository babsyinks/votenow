import { fireEvent, render, screen } from "@testing-library/react";
import AdminFormDetails from "features/admin/components/AdminFormDetails";
import type { ContestantForm } from "features/admin/hooks/useContestantForm";
import { createContestant } from "features/election-manager-dashboard/__tests__/testData";
import { vi } from "vitest";

import { writeRichText } from "@/__tests__/testUtils/richTextField";

const renderForm = (changes: Partial<ContestantForm> = {}) => {
  const form: ContestantForm = {
    contestant: {
      surname: "Obi",
      firstName: "Ada",
      post: "President",
      manifesto: "",
      profile: "",
      picture: null,
    },
    positions: ["President", "Time Keeper"],
    fullName: "Ada Obi",
    original: null,
    isComplete: false,
    isSaving: false,
    errorMessage: undefined,
    successMessage: "",
    clearSuccess: vi.fn(),
    change: vi.fn(),
    edit: vi.fn(),
    stopEditing: vi.fn(),
    submit: vi.fn(),
    ...changes,
  };
  render(<AdminFormDetails form={form} />);
  return form;
};

describe("AdminFormDetails", () => {
  it("shows the contestant's details and passes on every change", async () => {
    const { change } = renderForm();
    expect(screen.getByLabelText("Surname")).toHaveValue("Obi");
    expect(screen.getByLabelText("First name")).toHaveValue("Ada");

    fireEvent.change(screen.getByLabelText("Position"), {
      target: { value: "Time Keeper" },
    });
    expect(change).toHaveBeenCalledWith({ post: "Time Keeper" });
    await writeRichText("Manifesto", "<p>Open budgets</p>");
    expect(change).toHaveBeenCalledWith({ manifesto: "<p>Open budgets</p>" });
    await writeRichText(/^Profile/, "<p>BSc Economics</p>");
    expect(change).toHaveBeenCalledWith({ profile: "<p>BSc Economics</p>" });
  });

  it("can only be submitted once it is complete", () => {
    renderForm();
    expect(
      screen.getByRole("button", { name: "Add contestant" }),
    ).toBeDisabled();
  });

  it("submits a complete form", () => {
    const { submit } = renderForm({ isComplete: true });
    fireEvent.click(screen.getByRole("button", { name: "Add contestant" }));
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it("says who is being edited, and stops editing on Cancel", () => {
    const { stopEditing } = renderForm({
      original: { ...createContestant("Ada"), position: "President" },
    });
    expect(
      screen.getByRole("heading", { name: "Editing Ada Obi" }),
    ).toHaveFocus();
    expect(
      screen.getByRole("button", { name: "Save changes" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(stopEditing).toHaveBeenCalledTimes(1);
  });

  it("can't be changed or sent again while it is being saved", () => {
    renderForm({ isComplete: true, isSaving: true });
    expect(screen.getByLabelText("Surname")).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Adding contestant…" }),
    ).toBeDisabled();
  });
});
