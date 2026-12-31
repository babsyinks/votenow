import type { HTMLAttributes } from "react";

import styles from "./SoftDial.module.css";

interface SoftDialProps extends HTMLAttributes<HTMLDivElement> {
  /** The CSS background of the ring. */
  ring: string;
  variant?: "thin" | "small";
}

/** A raised disc with a colored ring in it. What it is given is shown in the middle. */
export default function SoftDial({
  ring,
  variant,
  children,
  ...rest
}: SoftDialProps) {
  return (
    <div
      className={`${styles.dial} ${variant ? styles[variant] : ""}`}
      {...rest}
    >
      <div className={styles.groove}>
        <div className={styles.ring} style={{ background: ring }}>
          <div className={styles.center}>{children}</div>
        </div>
      </div>
    </div>
  );
}
