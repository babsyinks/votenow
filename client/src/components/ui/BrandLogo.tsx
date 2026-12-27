import logo from "assets/images/votenow-logo.png";

import styles from "./BrandLogo.module.css";

interface BrandLogoProps {
  /** Width and height of the logo image, in pixels. */
  size?: number;
  /** Use dark text, for white or light backgrounds. */
  onLight?: boolean;
}

/** The VoteNow logo followed by the product name. */
export default function BrandLogo({
  size = 50,
  onLight = false,
}: BrandLogoProps) {
  return (
    <span className={`${styles.brand} ${onLight ? styles.onLight : ""}`}>
      <img
        src={logo}
        alt="VoteNow"
        width={size}
        height={size}
        className={styles.logo}
      />
      {/* Hidden from screen readers because the image already says the name. */}
      <span className={styles.name} aria-hidden="true">
        Vote<span className={styles.accent}>Now</span>
      </span>
    </span>
  );
}
