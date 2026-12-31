import { lazy, Suspense } from "react";

import styles from "./RichTextEditor.module.css";

// The editor needs large packages, which only those who open a form with it have to load
const RichTextEditor = lazy(() => import("./RichTextEditor"));

export interface RichTextFieldProps {
  id: string;
  /** The id of the element that says what the text is for. */
  labelledBy: string;
  /** The text as HTML, or an empty string. */
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
  /** Whether the form around it has a neumorphic look. */
  isSoft?: boolean;
}

/** A field for text with headings, lists, colors and so on. Show what it returns with RichText. */
export default function RichTextField(props: RichTextFieldProps) {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className={`${styles.loading} ${props.isSoft ? styles.soft : ""}`}
        >
          Loading editor...
        </div>
      }
    >
      <RichTextEditor {...props} />
    </Suspense>
  );
}
