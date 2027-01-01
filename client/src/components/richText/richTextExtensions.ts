import type { Editor } from "@tiptap/core";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import StarterKit from "@tiptap/starter-kit";

import { findTextColor } from "./textColors";

/** Leaves out other colors in pasted text, which could be impossible to read here. */
const ListedColor = Color.extend({
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          color: {
            default: null,
            parseHTML: ({ style }) => findTextColor(style.color),
            renderHTML: ({ color }) =>
              color ? { style: `color: ${color}` } : {},
          },
        },
      },
    ];
  },
});

/**
 * What can be written. Change `RichText.tsx` along with it, and the server's `sanitizeRichText.ts`,
 * as they only keep the same things. Headings start at 3, as they go below those of a page.
 */
export const richTextExtensions = [
  StarterKit.configure({
    heading: { levels: [3, 4] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
    trailingNode: false,
  }),
  TextStyle,
  ListedColor,
];

/** Gives headings in pasted text the levels that headings have here. */
export const adaptPastedHeadings = (html: string): string =>
  html
    .replace(/<(\/?)h[12](?=[\s>])/gi, "<$1h3")
    .replace(/<(\/?)h[56](?=[\s>])/gi, "<$1h4");

/** Returns what was written as HTML, or an empty string when there are no words in it. */
export const getRichText = (editor: Editor): string =>
  editor.getText().trim() ? editor.getHTML() : "";
