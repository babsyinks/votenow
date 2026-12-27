import AdminFormFieldGroup from "./AdminFormFieldGroup";
import styles from "./users/AdminUsers.module.css";
import getOptions from "../helpers/options";
import type { AdminFormFieldBaseProps } from "../types/adminFormFieldTypes";

export type AdminFormFieldSelectProps =
  AdminFormFieldBaseProps<HTMLSelectElement>;

/** Renders the list of posts to choose from, with its label. */
export default function AdminFormFieldSelect({
  label,
  name,
  value,
  onChange,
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
        {getOptions().map(({ optionLabel, optionValue }) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </AdminFormFieldGroup>
  );
}
