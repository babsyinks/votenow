import Block from "components/ui/Block";
import Section from "components/ui/Section";

import ElectionStatusIndicators from "./ElectionStatusIndicators";
import styles from "./HeroSection.module.css";
import HeroSectionImage from "./HeroSectionImage";
import HeroSectionLink from "./HeroSectionLink";
import HeroSectionMessage from "./HeroSectionMessage";
import type { UserAuthStatus } from "../types/userAuthStatus";

export default function HeroSection({ userIsAuthenticated }: UserAuthStatus) {
  return (
    <Section className="px-1p5r-py-4r bg-gradient-blue text-white">
      {userIsAuthenticated && <ElectionStatusIndicators />}
      <Block type="flex" className={styles.hero}>
        <Block className="flex-1 p-1r fadeInLeft">
          <HeroSectionMessage />
          <HeroSectionLink userIsAuthenticated={userIsAuthenticated} />
        </Block>
        <Block type="flex-horz" className="flex-1 p-1r fadeInLeft">
          <HeroSectionImage />
        </Block>
      </Block>
    </Section>
  );
}
