import DOMPurify from "dompurify";
import { useMemo } from "react";

import styles from "./RichText.module.css";

const ALLOWED = {
  ALLOWED_TAGS: [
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
  ALLOWED_ATTR: ["style"],
};

/**
 * Shows text that was written in a RichTextField. The server has already made it safe, and it is
 * checked again here because this puts it on the page as HTML.
 */
export default function RichText({ html }: { html: string }) {
  const safeHtml = useMemo(() => DOMPurify.sanitize(html, ALLOWED), [html]);

  return (
    <div
      className={styles.richText}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}
