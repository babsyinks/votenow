import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect } from "react";

import contentStyles from "./RichText.module.css";
import styles from "./RichTextEditor.module.css";
import {
  adaptPastedHeadings,
  getRichText,
  richTextExtensions,
} from "./richTextExtensions";
import type { RichTextFieldProps } from "./RichTextField";
import RichTextToolbar from "./RichTextToolbar";

/** Use RichTextField instead, which only loads this when a form needs it. */
export default function RichTextEditor({
  id,
  labelledBy,
  value,
  onChange,
  disabled = false,
  isSoft = false,
}: RichTextFieldProps) {
  const editor = useEditor({
    extensions: richTextExtensions,
    content: value,
    editable: !disabled,
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelledBy,
        class: `${styles.content} ${contentStyles.richText}`,
      },
      transformPastedHTML: adaptPastedHeadings,
    },
    onUpdate: (update) => onChange(getRichText(update.editor)),
  });

  // On slow devices the editor can be replaced right after it is made. Until this renders with the
  // new one, there is nothing left to change.
  useEffect(() => {
    if (!editor.isDestroyed) editor.setEditable(!disabled, false);
  }, [disabled, editor]);

  // The form can change the text too, for example by clearing it once it is saved. Undo must not
  // bring back what belonged to someone else.
  useEffect(() => {
    if (editor.isDestroyed || value === getRichText(editor)) return;
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent(value, { emitUpdate: false })
      .run();
  }, [editor, value]);

  return (
    <div className={`${styles.editor} ${isSoft ? styles.soft : ""}`}>
      <RichTextToolbar editor={editor} disabled={disabled} />
      <EditorContent editor={editor} />
    </div>
  );
}
