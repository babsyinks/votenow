import { CircleX } from "lucide-react";

import styles from "./FormError.module.css";

export interface FormErrorProps {
  /** What is wrong. Without it, nothing is shown. */
  message?: string;
  className?: string;
}

/** Says in a form what went wrong, next to what it is about. */
export default function FormError({ message, className = "" }: FormErrorProps) {
  if (!message) return null;
  return (
    <p role="alert" className={`${styles.error} ${className}`}>
      <CircleX size={18} aria-hidden="true" className={styles.icon} />
      <span className={styles.message}>{message}</span>
    </p>
  );
}
