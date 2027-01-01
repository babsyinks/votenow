import { render, screen } from "@testing-library/react";
import AdminFormFieldGroup from "features/admin/components/AdminFormFieldGroup";

describe("AdminFormFieldGroup", () => {
  it("labels the field it contains", () => {
    render(
      <AdminFormFieldGroup label="Email" name="email">
        <input id="email" />
      </AdminFormFieldGroup>,
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "email");
  });
});
