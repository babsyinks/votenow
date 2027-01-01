import Block from "components/ui/Block";
import buttonStyles from "components/ui/Button.module.css";
import {
  contestantTopics,
  getContestantsPath,
  type ContestantTopic,
} from "features/contestants/helpers/contestantTopics";
import { ContestantType } from "features/election/types/contestantType";
import { ExternalLink } from "lucide-react";
import React from "react";
import { Link, useParams } from "react-router-dom";

export interface ContestantPageLinkProps {
  /** Which page about the contestant it opens */
  topic: ContestantTopic;
  contestant: Pick<ContestantType, "contestant_id" | "firstname" | "surname">;
}

const colors: Record<ContestantTopic, string> = {
  profile: buttonStyles["swp-col-blu"],
  manifesto: buttonStyles["swp-col-blv"],
};

/**
 * Opens a contestant's profile or manifesto. It does so in a new tab, so that voters keep their
 * place on the ballot.
 */
const ContestantPageLink: React.FC<ContestantPageLinkProps> = ({
  topic,
  contestant: { contestant_id, firstname, surname },
}) => {
  const { shortLink = "" } = useParams<{ shortLink: string }>();
  const { btn, "contestant-btn": wide } = buttonStyles;
  const { action } = contestantTopics[topic];

  return (
    <Block>
      <Link
        to={getContestantsPath(topic, shortLink, contestant_id)}
        target="_blank"
        rel="noopener"
        className={`${btn} ${wide} ${colors[topic]}`}
        aria-label={`${action} of ${firstname} ${surname} (opens in a new tab)`}
      >
        <ExternalLink aria-hidden="true" />
        {action}
      </Link>
    </Block>
  );
};

export default ContestantPageLink;
