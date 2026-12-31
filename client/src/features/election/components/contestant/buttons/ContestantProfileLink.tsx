import Block from "components/ui/Block";
import buttonStyles from "components/ui/Button.module.css";
import { ContestantType } from "features/election/types/contestantType";
import { ExternalLink } from "lucide-react";
import React from "react";
import { Link, useParams } from "react-router-dom";

export interface ContestantProfileLinkProps {
  contestant: Pick<ContestantType, "contestant_id" | "firstname" | "surname">;
}

/**
 * Opens a contestant's profile. It does so in a new tab, so that voters keep their place on the
 * ballot.
 */
const ContestantProfileLink: React.FC<ContestantProfileLinkProps> = ({
  contestant: { contestant_id, firstname, surname },
}) => {
  const { shortLink } = useParams<{ shortLink: string }>();
  const { btn, "contestant-btn": wide, "primary-btn": blue } = buttonStyles;

  return (
    <Block>
      <Link
        to={`/${shortLink}/contestants/${contestant_id}`}
        target="_blank"
        rel="noopener"
        className={`${btn} ${wide} ${blue}`}
        aria-label={`View Profile of ${firstname} ${surname} (opens in a new tab)`}
      >
        <ExternalLink aria-hidden="true" />
        View Profile
      </Link>
    </Block>
  );
};

export default ContestantProfileLink;
