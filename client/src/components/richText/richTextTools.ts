import type { Editor } from "@tiptap/core";
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Underline,
  type LucideIcon,
} from "lucide-react";

interface RichTextTool {
  label: string;
  icon: LucideIcon;
  /** Whether the selected text already looks like this. */
  isOn: (editor: Editor) => boolean;
  toggle: (editor: Editor) => void;
}

export const RICH_TEXT_TOOLS: RichTextTool[] = [
  {
    label: "Heading",
    icon: Heading1,
    isOn: (editor) => editor.isActive("heading", { level: 3 }),
    toggle: (editor) =>
      editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    label: "Subheading",
    icon: Heading2,
    isOn: (editor) => editor.isActive("heading", { level: 4 }),
    toggle: (editor) =>
      editor.chain().focus().toggleHeading({ level: 4 }).run(),
  },
  {
    label: "Bold",
    icon: Bold,
    isOn: (editor) => editor.isActive("bold"),
    toggle: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    label: "Italic",
    icon: Italic,
    isOn: (editor) => editor.isActive("italic"),
    toggle: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    label: "Underline",
    icon: Underline,
    isOn: (editor) => editor.isActive("underline"),
    toggle: (editor) => editor.chain().focus().toggleUnderline().run(),
  },
  {
    label: "Bulleted list",
    icon: List,
    isOn: (editor) => editor.isActive("bulletList"),
    toggle: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Numbered list",
    icon: ListOrdered,
    isOn: (editor) => editor.isActive("orderedList"),
    toggle: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
];
