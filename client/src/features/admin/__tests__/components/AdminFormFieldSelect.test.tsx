import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import AdminFormFieldSelect from "features/admin/components/AdminFormFieldSelect";
import getOptions from "features/admin/helpers/options";

describe("AdminFormFieldSelect", () => {
  it("offers every post and passes on the chosen one", () => {
    const onChange = vi.fn();
    render(
      <AdminFormFieldSelect
        label="Post"
        name="post"
        value="president"
        onChange={onChange}
      />,
    );
    const select = screen.getByLabelText("Post");
    expect(select).toHaveValue("president");
    getOptions().forEach(({ optionLabel }) => {
      expect(
        screen.getByRole("option", { name: optionLabel }),
      ).toBeInTheDocument();
    });

    fireEvent.change(select, { target: { value: "chief whip" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
