import { fireEvent, render, screen } from "@testing-library/react";
import AdminFormFieldFile from "features/admin/components/AdminFormFieldFile";
import { vi } from "vitest";

const picture = new File(["face"], "ada.png", { type: "image/png" });

const field = (
  file: File | null,
  onChange = vi.fn(),
  currentPicture?: string,
) => (
  <AdminFormFieldFile
    label="Choose a picture"
    hint="Shown on the ballot"
    name="picture"
    file={file}
    currentPicture={currentPicture}
    onChange={onChange}
  />
);

describe("AdminFormFieldFile", () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => "blob:picture");
    URL.revokeObjectURL = vi.fn();
  });

  it("asks for a picture and passes on the chosen one", () => {
    const onChange = vi.fn();
    render(field(null, onChange));
    const input = screen.getByLabelText("Choose a picture");
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("accept", "image/*");

    fireEvent.change(input, { target: { files: [picture] } });
    expect(onChange).toHaveBeenCalledWith(picture);
    fireEvent.change(input, { target: { files: [] } });
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("shows the chosen picture, and the camera again once it is cleared", () => {
    const { container, rerender } = render(field(picture));
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "blob:picture",
    );
    expect(screen.getByText("ada.png")).toBeInTheDocument();

    rerender(field(null));
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByText("Choose a picture")).toBeInTheDocument();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:picture");
  });

  it("shows the picture in use until another one is chosen", () => {
    const inUse = "https://pictures.example/ada.png";
    const { container, rerender } = render(field(null, vi.fn(), inUse));
    expect(container.querySelector("img")).toHaveAttribute("src", inUse);
    rerender(field(picture, vi.fn(), inUse));
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "blob:picture",
    );
  });
});
