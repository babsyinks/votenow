import { act, screen } from "@testing-library/react";
import type { Editor } from "@tiptap/core";

// Loaded ahead, or tests could be over before it is there
import "components/richText/RichTextEditor";

/** Waits for the editor of a RichTextField, whose code is loaded when a form needs it. */
export const findRichTextField = (label: string | RegExp) =>
  screen.findByLabelText(label, { selector: "[contenteditable]" });

/**
 * Replaces what is in a RichTextField. It uses the field's own editor, because jsdom can't type in
 * elements that aren't inputs.
 */
export const writeRichText = async (label: string | RegExp, html: string) => {
  const field = await findRichTextField(label);
  const { editor } = field as HTMLElement & { editor: Editor };
  act(() => {
    editor.chain().selectAll().insertContent(html).run();
  });
};
