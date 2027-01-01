import FormError, { type FormErrorProps } from "components/ui/FormError";

import styles from "./AuthFormError.module.css";

/** A FormError that sits right under an auth field, inside the space below the field. */
export default function AuthFormError({
  message,
}: Pick<FormErrorProps, "message">) {
  return <FormError message={message} className={styles.underField} />;
}
