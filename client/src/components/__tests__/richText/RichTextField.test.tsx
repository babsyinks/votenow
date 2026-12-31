import { act, fireEvent, render, screen } from "@testing-library/react";
import type { Editor } from "@tiptap/core";
import RichTextField from "components/richText/RichTextField";
import { useState } from "react";
import { vi } from "vitest";

import {
  findRichTextField,
  writeRichText,
} from "@/__tests__/testUtils/richTextField";

const onChange = vi.fn();

const Form = ({ text = "", disabled = false }) => {
  const [value, setValue] = useState(text);
  const change = (html: string) => {
    onChange(html);
    setValue(html);
  };
  return (
    <>
      <span id="label">Profile</span>
      <RichTextField
        id="profile"
        labelledBy="label"
        value={value}
        onChange={change}
        disabled={disabled}
      />
      <button type="button" onClick={() => setValue("")}>
        Clear
      </button>
    </>
  );
};

const press = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

const getEditor = async () =>
  ((await findRichTextField("Profile")) as HTMLElement & { editor: Editor })
    .editor;

const paste = async (html: string) => {
  const editor = await getEditor();
  act(() => {
    // jsdom has no ClipboardEvent
    editor.view.pasteHTML(html, new Event("paste") as ClipboardEvent);
  });
};

describe("RichTextField", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the text it is given, with its headings", async () => {
    render(<Form text="<h3>Education</h3><p>BSc</p>" />);
    expect(await findRichTextField("Profile")).toHaveTextContent(
      "EducationBSc",
    );
    expect(
      screen.getByRole("heading", { name: "Education" }),
    ).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ["Heading", "<h3>BSc</h3>"],
    ["Subheading", "<h4>BSc</h4>"],
    ["Bold", "<p><strong>BSc</strong></p>"],
    ["Italic", "<p><em>BSc</em></p>"],
    ["Underline", "<p><u>BSc</u></p>"],
    ["Bulleted list", "<ul><li><p>BSc</p></li></ul>"],
    ["Numbered list", "<ol><li><p>BSc</p></li></ol>"],
  ])("changes the selected text with %s, and back", async (tool, html) => {
    render(<Form text="<p>BSc</p>" />);
    const editor = await getEditor();
    act(() => {
      editor.commands.selectAll();
    });

    press(tool);
    expect(onChange).toHaveBeenLastCalledWith(html);
    expect(screen.getByRole("button", { name: tool })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    press(tool);
    expect(onChange).toHaveBeenLastCalledWith("<p>BSc</p>");
  });

  it("colors the selected text", async () => {
    render(<Form text="<p>BSc</p>" />);
    const editor = await getEditor();
    act(() => {
      editor.commands.selectAll();
    });
    expect(
      screen.queryByRole("button", { name: "Red" }),
    ).not.toBeInTheDocument();

    press("Text color");
    press("Red");
    expect(onChange).toHaveBeenLastCalledWith(
      '<p><span style="color: rgb(185, 28, 28);">BSc</span></p>',
    );
    expect(screen.getByRole("button", { name: "Red" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    press("No color");
    expect(onChange).toHaveBeenLastCalledWith("<p>BSc</p>");
  });

  it("is empty when there are no words in it", async () => {
    render(<Form text="<p>BSc</p>" />);
    await writeRichText("Profile", "<p></p><p> </p>");
    expect(onChange).toHaveBeenLastCalledWith("");
  });

  it("can be cleared by the form, which Undo doesn't take back", async () => {
    render(<Form />);
    await writeRichText("Profile", "<p>Ada's profile</p>");
    press("Clear");
    const field = await findRichTextField("Profile");
    expect(field).toHaveTextContent("");
    const undo = screen.getByRole("button", { name: "Undo" });
    if (!undo.hasAttribute("disabled")) fireEvent.click(undo);
    expect(field).toHaveTextContent("");
  });

  it("adapts the headings of pasted text, and only keeps colors from its list", async () => {
    render(<Form />);
    await paste(
      '<h1>CV</h1><h5>Work</h5><p><span style="color: rgb(255, 255, 255)">Hidden</span> ' +
        '<span style="color: rgb(185, 28, 28)">red</span></p>',
    );
    const html = onChange.mock.lastCall?.[0];
    expect(html).toContain("<h3>CV</h3>");
    expect(html).toContain("<h4>Work</h4>");
    expect(html).toContain('<span style="color: rgb(185, 28, 28);">red</span>');
    expect(html).toContain("Hidden");
    expect(html).not.toContain("255");
  });

  it("can't be changed while it is disabled", async () => {
    render(<Form text="<p>BSc</p>" disabled />);
    expect(
      await screen.findByLabelText("Profile", { selector: "#profile" }),
    ).toHaveAttribute("contenteditable", "false");
    expect(screen.getByRole("button", { name: "Bold" })).toBeDisabled();
  });
});
