import Block from "components/ui/Block";
import Heading from "components/ui/Heading";
import Paragraph from "components/ui/Paragraph";
import Section from "components/ui/Section";

import styles from "./IndustriesServedDetails.module.css";
import IndustryList from "./IndustryList";

export default function IndustriesServedDetails() {
  return (
    <Section
      className={`text-white bg-gradient-translucent-blue ${styles.section}`}
    >
      <Block className="mxw-72r mx-auto ta-center">
        <Heading
          type="h2"
          className={`text-3xl-r fw-700 mb-1r ${styles.heading}`}
        >
          Who We Serve
        </Heading>
        <Paragraph
          useDefaultStyle={false}
          className="text-lg-r lh-2r text-white mxw-48r mx-auto"
        >
          Our voting platform is designed to serve a diverse range of industries
          and organizations, ensuring secure, transparent, and inclusive
          decision-making processes for groups of all sizes.
        </Paragraph>
        <IndustryList />
      </Block>
    </Section>
  );
}
