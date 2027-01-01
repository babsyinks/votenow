import PersonAvatar from "components/icons/PersonAvatar";
import Block from "components/ui/Block";
import Img from "components/ui/Img";
import React, { useState } from "react";

import style from "./ContestantPicture.module.css";

export interface ContestantPictureProps {
  /** The link to the picture to be rendered in this component. It is empty when there is none. */
  picture: string;
  /** Indicates if the full picture size should be displayed */
  showFullPicture?: boolean;
}

/**
 * Holds a contestant's picture formatting and content. An avatar takes the picture's place when
 * there is none or it can't load.
 */
const ContestantPicture: React.FC<ContestantPictureProps> = ({
  picture,
  showFullPicture = false,
}) => {
  const [failedPicture, setFailedPicture] = useState("");
  const className = `${style["contestant-picture"]} ${
    showFullPicture ? style["contestant-picture-full"] : ""
  }`;

  return (
    <Block className={style["contestant-picture-wrapper"]}>
      {picture && picture !== failedPicture ? (
        <Img
          className={className}
          src={picture}
          alt="contestant"
          onError={() => setFailedPicture(picture)}
        />
      ) : (
        <PersonAvatar className={className} />
      )}
    </Block>
  );
};

export default ContestantPicture;
