import Footer from "components/ui/Footer";
import type { JSX } from "react";

/**
 * The main footer component for displaying site-wide footer content.
 *
 * @returns The rendered <footer> element with copyright.
 */
export default function MainFooter(): JSX.Element {
  const year = new Date().getFullYear();

  return (
    <Footer
      className="ta-center px-1p5r-py-2r text-base-r text-white bg-gradient-translucent-blue"
      // The year may have changed since the page was built
      suppressHydrationWarning
    >
      © {year} Corestack Technologies
    </Footer>
  );
}
