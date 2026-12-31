import { NavLink, type NavLinkProps } from "react-router-dom";

import styles from "./PillLink.module.css";

interface PillLinkProps extends Omit<NavLinkProps, "className"> {
  /** Whether it is what most people come to the page for. */
  isStrong?: boolean;
}

/** A soft, raised link. It shows a spinner while the page it opens is loading. */
export default function PillLink({
  isStrong = false,
  ...linkProps
}: PillLinkProps) {
  return (
    <NavLink
      end
      className={`${styles.pill} ${isStrong ? styles.strong : ""}`}
      {...linkProps}
    />
  );
}
