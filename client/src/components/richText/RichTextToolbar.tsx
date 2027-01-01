import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { Palette, Redo2, Undo2 } from "lucide-react";
import { useState } from "react";

import styles from "./RichTextEditor.module.css";
import { RICH_TEXT_TOOLS } from "./richTextTools";
import TextColorPicker from "./TextColorPicker";
import { findTextColor } from "./textColors";

const getTextColor = (editor: Editor): string | null =>
  findTextColor(String(editor.getAttributes("textStyle").color ?? ""));

interface RichTextToolbarProps {
  editor: Editor;
  disabled: boolean;
}

/** The buttons that change how the selected text looks, or what is typed next. */
export default function RichTextToolbar({
  editor,
  disabled,
}: RichTextToolbarProps) {
  const [showsColors, setShowsColors] = useState(false);
  const { active, color, canUndo, canRedo } = useEditorState({
    editor,
    selector: () => {
      const isReady = !editor.isDestroyed;
      return {
        active: RICH_TEXT_TOOLS.map(({ isOn }) => isReady && isOn(editor)),
        color: isReady ? getTextColor(editor) : null,
        canUndo: isReady && editor.can().undo(),
        canRedo: isReady && editor.can().redo(),
      };
    },
  });
  const history = [
    {
      label: "Undo",
      icon: Undo2,
      isPossible: canUndo,
      run: () => editor.chain().focus().undo().run(),
    },
    {
      label: "Redo",
      icon: Redo2,
      isPossible: canRedo,
      run: () => editor.chain().focus().redo().run(),
    },
  ];

  return (
    <>
      <div role="group" aria-label="Text style" className={styles.tools}>
        {RICH_TEXT_TOOLS.map(({ label, icon: Icon, toggle }, index) => (
          <button
            key={label}
            type="button"
            className={styles.tool}
            aria-label={label}
            title={label}
            aria-pressed={active[index]}
            disabled={disabled}
            onClick={() => toggle(editor)}
          >
            <Icon size={19} aria-hidden="true" />
          </button>
        ))}
        <button
          type="button"
          className={styles.tool}
          aria-label="Text color"
          title="Text color"
          aria-expanded={showsColors}
          disabled={disabled}
          onClick={() => setShowsColors(!showsColors)}
        >
          <Palette
            size={19}
            aria-hidden="true"
            style={{ color: color ?? undefined }}
          />
        </button>
        {history.map(({ label, icon: Icon, isPossible, run }) => (
          <button
            key={label}
            type="button"
            className={styles.tool}
            aria-label={label}
            title={label}
            disabled={disabled || !isPossible}
            onClick={run}
          >
            <Icon size={19} aria-hidden="true" />
          </button>
        ))}
      </div>
      {showsColors && !disabled && (
        <TextColorPicker editor={editor} current={color} />
      )}
    </>
  );
}
