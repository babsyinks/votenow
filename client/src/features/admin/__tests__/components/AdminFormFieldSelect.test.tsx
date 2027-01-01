import { fireEvent, render, screen } from "@testing-library/react";
import AdminFormFieldSelect from "features/admin/components/AdminFormFieldSelect";
import { vi } from "vitest";

const renderSelect = (value: string) => {
  const onChange = vi.fn();
  render(
    <AdminFormFieldSelect
      label="Position"
      name="post"
      value={value}
      onChange={onChange}
      options={["President", "Time Keeper"]}
      placeholder="Select a position"
    />,
  );
  return onChange;
};

describe("AdminFormFieldSelect", () => {
  it("offers every option and passes on the chosen one", () => {
    const onChange = renderSelect("President");
    const select = screen.getByLabelText("Position");
    expect(select).toHaveValue("President");
    expect(
      screen.getAllByRole("option").map(({ textContent }) => textContent),
    ).toEqual(["Select a position", "President", "Time Keeper"]);

    fireEvent.change(select, { target: { value: "Time Keeper" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("shows the placeholder until something is chosen", () => {
    renderSelect("");
    expect(screen.getByLabelText("Position")).toHaveDisplayValue(
      "Select a position",
    );
    expect(
      screen.getByRole("option", { name: "Select a position" }),
    ).toBeDisabled();
  });
});
