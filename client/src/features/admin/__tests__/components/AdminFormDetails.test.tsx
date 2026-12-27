import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import AdminFormDetails from "features/admin/components/AdminFormDetails";
import type { ContestantForm } from "features/admin/hooks/useContestantForm";

const renderForm = (changes: Partial<ContestantForm> = {}) => {
  const form: ContestantForm = {
    contestant: {
      surname: "Obi",
      firstName: "Ada",
      post: "President",
      manifesto: "",
      picture: null,
    },
    positions: ["President", "Time Keeper"],
    fullName: "Ada Obi",
    isComplete: false,
    isSaving: false,
    errorMessage: undefined,
    successMessage: "",
    change: vi.fn(),
    submit: vi.fn(),
    ...changes,
  };
  render(<AdminFormDetails form={form} />);
  return form;
};

describe("AdminFormDetails", () => {
  it("shows the contestant's details and passes on every change", () => {
    const { change } = renderForm();
    expect(screen.getByLabelText("Surname")).toHaveValue("Obi");
    expect(screen.getByLabelText("First name")).toHaveValue("Ada");

    fireEvent.change(screen.getByLabelText("Position"), {
      target: { value: "Time Keeper" },
    });
    expect(change).toHaveBeenCalledWith({ post: "Time Keeper" });
    fireEvent.change(screen.getByLabelText("Manifesto"), {
      target: { value: "Open budgets" },
    });
    expect(change).toHaveBeenCalledWith({ manifesto: "Open budgets" });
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

  it("can't be changed or sent again while it is being saved", () => {
    renderForm({ isComplete: true, isSaving: true });
    expect(screen.getByLabelText("Surname")).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Adding contestant…" }),
    ).toBeDisabled();
  });
});
