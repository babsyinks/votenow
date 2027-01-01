import { fireEvent, render, screen } from "@testing-library/react";
import AdminFormFieldTextArea from "features/admin/components/AdminFormFieldTextArea";
import { vi } from "vitest";

describe("AdminFormFieldTextArea", () => {
  it("renders a labelled text area and passes on what is typed", () => {
    const onChange = vi.fn();
    render(
      <AdminFormFieldTextArea
        label="Manifesto"
        name="manifesto"
        value="Sample text"
        onChange={onChange}
      />,
    );
    const textarea = screen.getByLabelText("Manifesto");
    expect(textarea).toHaveAttribute("name", "manifesto");
    expect(textarea).toHaveValue("Sample text");

    fireEvent.change(textarea, { target: { value: "New content" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
