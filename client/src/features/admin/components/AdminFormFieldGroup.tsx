import React from "react";

import styles from "./users/AdminUsers.module.css";

export interface AdminFormFieldGroupProps {
  /** The label text to display for the form field */
  label: React.ReactNode;
  /** The id of the form field the label belongs to */
  name: string;
  /** The form field element(s) to render below the label */
  children: React.ReactNode;
}

/** Renders a label with its form field below it. */
export default function AdminFormFieldGroup({
  label,
  name,
  children,
}: AdminFormFieldGroupProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {children}
    </div>
  );
}
