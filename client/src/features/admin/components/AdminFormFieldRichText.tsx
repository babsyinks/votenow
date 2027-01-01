import RichTextField from "components/richText/RichTextField";

import AdminFormFieldGroup, { getLabelId } from "./AdminFormFieldGroup";

export interface AdminFormFieldRichTextProps {
  label: string;
  name: string;
  /** The text as HTML, or an empty string. */
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
}

/** Renders a field for text with headings, lists, colors and so on, with its label. */
export default function AdminFormFieldRichText({
  label,
  name,
  ...fieldProps
}: AdminFormFieldRichTextProps) {
  return (
    <AdminFormFieldGroup label={label} name={name}>
      <RichTextField
        id={name}
        labelledBy={getLabelId(name)}
        isSoft
        {...fieldProps}
      />
    </AdminFormFieldGroup>
  );
}
