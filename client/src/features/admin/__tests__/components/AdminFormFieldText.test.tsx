import { fireEvent, render, screen } from "@testing-library/react";
import AdminFormFieldText from "features/admin/components/AdminFormFieldText";
import { vi } from "vitest";

describe("AdminFormFieldText", () => {
  it("renders a labelled text field and passes on what is typed", () => {
    const onChange = vi.fn();
    render(
      <AdminFormFieldText
        label="Surname"
        name="surname"
        value="Obi"
        onChange={onChange}
      />,
    );
    const input = screen.getByLabelText("Surname");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("name", "surname");
    expect(input).toHaveValue("Obi");

    fireEvent.change(input, { target: { value: "Ude" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("can ask for an email that has to be filled in", () => {
    render(
      <AdminFormFieldText
        label="Email"
        name="email"
        type="email"
        value=""
        onChange={vi.fn()}
        required
      />,
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Email")).toBeRequired();
  });
});
