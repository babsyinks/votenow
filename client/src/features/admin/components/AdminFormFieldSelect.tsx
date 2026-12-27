import AdminFormFieldGroup from "./AdminFormFieldGroup";
import styles from "./users/AdminUsers.module.css";
import type { AdminFormFieldBaseProps } from "../types/adminFormFieldTypes";

export interface AdminFormFieldSelectProps extends AdminFormFieldBaseProps<HTMLSelectElement> {
  options: string[];
  /** What to show until something is chosen. */
  placeholder: string;
}

/** Renders a list of options to choose from, with its label. */
export default function AdminFormFieldSelect({
  label,
  name,
  value,
  onChange,
  options,
  placeholder,
}: AdminFormFieldSelectProps) {
  return (
    <AdminFormFieldGroup label={label} name={name}>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className={styles.input}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </AdminFormFieldGroup>
  );
}
