import type { CSSProperties } from "react";

import styles from "./ShareBar.module.css";

/** A bar in a groove, filled for a share from 0 to 1. Say the same in text beside it. */
export default function ShareBar({ share }: { share: number }) {
  return (
    <div
      className={styles.track}
      style={{ "--share": share } as CSSProperties}
      aria-hidden="true"
    >
      {share > 0 && <div className={styles.fill} />}
    </div>
  );
}
