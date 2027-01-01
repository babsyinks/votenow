import Footer from "components/ui/Footer";
import { Link } from "react-router-dom";

import styles from "./PageFooter.module.css";

/** The footer of the pages for voters: the user dashboard and the results. */
export default function PageFooter() {
  return (
    <Footer className={styles.footer}>
      <span>© {new Date().getFullYear()} Corestack Technologies</span>
      <span>
        Need assistance? <Link to="/help">Visit our Help Center</Link>
      </span>
    </Footer>
  );
}
