import Block from "components/ui/Block";
import Section from "components/ui/Section";
import useWindowSize from "hooks/useWindowSize";

import HeroSectionImage from "./HeroSectionImage";
import HeroSectionLink from "./HeroSectionLink";
import HeroSectionMessage from "./HeroSectionMessage";
import type { UserAuthStatus } from "../types/userAuthStatus";

export default function HeroSection({ userIsAuthenticated }: UserAuthStatus) {
  const { width } = useWindowSize();
  const type = width >= 768 ? "flex-horz-sb" : "flex-vert";
  return (
    <Section type={type} className="px-1p5r-py-4r bg-gradient-blue text-white">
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
