import { render, screen } from "@testing-library/react";
import FormError from "components/ui/FormError";

describe("<FormError />", () => {
  it("announces what is wrong", () => {
    render(<FormError message="Enter a name" className="mb-1r" />);
    const error = screen.getByRole("alert");
    expect(error).toHaveTextContent("Enter a name");
    expect(error).toHaveClass("error", "mb-1r");
  });

  it("shows nothing while nothing is wrong", () => {
    const { container } = render(<FormError />);
    expect(container).toBeEmptyDOMElement();
  });
});
