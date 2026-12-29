import Block from "components/ui/Block";
import Section from "components/ui/Section";

import styles from "./HeroSection.module.css";
import HeroSectionImage from "./HeroSectionImage";
import HeroSectionLink from "./HeroSectionLink";
import HeroSectionMessage from "./HeroSectionMessage";
import type { UserAuthStatus } from "../types/userAuthStatus";

export default function HeroSection({ userIsAuthenticated }: UserAuthStatus) {
  return (
    <Section
      type="flex"
      className={`px-1p5r-py-4r bg-gradient-blue text-white ${styles.hero}`}
    >
      <Block className="flex-1 p-1r fadeInLeft">
        <HeroSectionMessage />
        <HeroSectionLink userIsAuthenticated={userIsAuthenticated} />
      </Block>
      <Block type="flex-horz" className="flex-1 p-1r fadeInLeft">
        <HeroSectionImage />
      </Block>
    </Section>
  );
}
