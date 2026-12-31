import sanitizeHtml from "sanitize-html";

/** What the dashboards' text editor can make. Everything else, such as scripts, is taken out. */
const ALLOWED: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "h3",
    "h4",
    "strong",
    "em",
    "u",
    "ul",
    "ol",
    "li",
    "span",
  ],
  allowedAttributes: { span: ["style"] },
  // Browsers write colors as "rgb(29, 78, 216)", whichever way they were set
  allowedStyles: {
    span: {
      color: [/^#[0-9a-f]{6}$/i, /^rgb\(\d{1,3}, ?\d{1,3}, ?\d{1,3}\)$/],
    },
  },
};

/**
 * Makes rich text from a form safe to show to others. Returns an empty string when it has no words
 * in it, even if there are empty paragraphs.
 */
export const sanitizeRichText = (value: unknown): string => {
  if (typeof value !== "string") return "";
  const words = sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
  });
  return words.trim() ? sanitizeHtml(value, ALLOWED).trim() : "";
};
