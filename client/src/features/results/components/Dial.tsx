import type { ReactNode } from "react";

import styles from "./Dial.module.css";
import { getDialBackground, type DialPart } from "../helpers/getDialBackground";

interface DialProps {
  parts: DialPart[];
  /** Shown in the middle. */
  children: ReactNode;
}

/** A soft ring that is divided by votes. It is only for the eye, so say the same in text. */
export default function Dial({ parts, children }: DialProps) {
  return (
    <div className={styles.dial} aria-hidden="true">
      <div className={styles.groove}>
        <div
          className={styles.ring}
          style={{ background: getDialBackground(parts) }}
        >
          <div className={styles.center}>{children}</div>
        </div>
      </div>
    </div>
  );
}
