import RichText from "components/richText/RichText";
import Block from "components/ui/Block";
import React from "react";

export interface ContestantManifestoInfoProps {
  /** The manifesto of the contestant, which is rich text as HTML */
  manifesto: string;
}

const ContestantManifestoInfo: React.FC<ContestantManifestoInfoProps> = ({
  manifesto,
}) => {
  return (
    <Block className="fw-normal ta-left">
      <RichText html={manifesto} />
    </Block>
  );
};

export default ContestantManifestoInfo;
