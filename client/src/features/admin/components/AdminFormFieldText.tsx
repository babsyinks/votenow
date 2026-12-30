import AdminFormFieldGroup from "./AdminFormFieldGroup";
import styles from "./users/AdminUsers.module.css";
import type { AdminFormFieldBaseProps } from "../types/adminFormFieldTypes";

export interface AdminFormFieldTextProps extends AdminFormFieldBaseProps<HTMLInputElement> {
  type?: "text" | "email" | "search" | "date" | "time";
  required?: boolean;
  "aria-invalid"?: boolean;
}

/** Renders a single-line text field with its label. */
export default function AdminFormFieldText({
  label,
  name,
  type = "text",
  ...inputProps
}: AdminFormFieldTextProps) {
  return (
    <AdminFormFieldGroup label={label} name={name}>
      <input
        id={name}
        name={name}
        type={type}
        className={styles.input}
        {...inputProps}
      />
    </AdminFormFieldGroup>
  );
}
