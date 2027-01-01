import type { Editor } from "@tiptap/core";
import { Ban } from "lucide-react";

import styles from "./RichTextEditor.module.css";
import { TEXT_COLORS } from "./textColors";

interface TextColorPickerProps {
  editor: Editor;
  /** The color of the selected text, or null when it has none of its own. */
  current: string | null;
}

/** A button for each color text can have, and one that takes the color away. */
export default function TextColorPicker({
  editor,
  current,
}: TextColorPickerProps) {
  const pick = (color: string | null) => {
    const change = editor.chain().focus();
    if (color) change.setColor(color).run();
    else change.unsetColor().run();
  };

  return (
    <div role="group" aria-label="Text colors" className={styles.colors}>
      <button
        type="button"
        className={styles.color}
        aria-label="No color"
        title="No color"
        aria-pressed={current === null}
        onClick={() => pick(null)}
      >
        <Ban size={20} aria-hidden="true" />
      </button>
      {TEXT_COLORS.map(({ name, value }) => (
        <button
          key={value}
          type="button"
          className={styles.color}
          aria-label={name}
          title={name}
          aria-pressed={current === value}
          onClick={() => pick(value)}
        >
          <span className={styles.swatch} style={{ background: value }} />
        </button>
      ))}
    </div>
  );
}
