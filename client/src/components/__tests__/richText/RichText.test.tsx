import { render, screen } from "@testing-library/react";
import RichText from "components/richText/RichText";

describe("RichText", () => {
  it("shows headings, lists and colors", () => {
    render(
      <RichText
        html={
          "<h3>Education</h3><ul><li><p><strong>BSc</strong></p></li></ul>" +
          '<p><span style="color:#b91c1c">Hardship fund</span></p>'
        }
      />,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Education" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("BSc");
    expect(screen.getByText("Hardship fund")).toHaveStyle({ color: "#b91c1c" });
  });

  it("takes out what could be harmful, even if the server missed it", () => {
    const { container } = render(
      <RichText
        html={
          '<p onclick="steal()">Hi</p><img src="x" onerror="steal()">' +
          '<script>steal()</script><a href="javascript:steal()">there</a>'
        }
      />,
    );
    expect(container.firstElementChild?.innerHTML).toBe("<p>Hi</p>there");
  });
});
