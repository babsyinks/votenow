import AdminFormFieldGroup from "./AdminFormFieldGroup";
import styles from "./users/AdminUsers.module.css";
import type { AdminFormFieldBaseProps } from "../types/adminFormFieldTypes";

export type AdminFormFieldTextAreaProps =
  AdminFormFieldBaseProps<HTMLTextAreaElement>;

/** Renders a text field for several lines of text, with its label. */
export default function AdminFormFieldTextArea({
  label,
  name,
  value,
  onChange,
}: AdminFormFieldTextAreaProps) {
  return (
    <AdminFormFieldGroup label={label} name={name}>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className={styles.input}
      />
    </AdminFormFieldGroup>
  );
}
