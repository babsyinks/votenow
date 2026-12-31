import SoftDial from "components/ui/SoftDial";
import { format, isThisYear } from "date-fns";
import { describeCount } from "features/results/helpers/describeCount";
import { ChevronRight } from "lucide-react";

import styles from "./ElectionDialCard.module.css";
import PillLink from "./PillLink";
import type { ElectionCard } from "../helpers/getElectionCards";

/** An election with the date that matters now in a dial, and a link to its contestants. */
export default function ElectionDialCard({
  election,
}: {
  election: ElectionCard;
}) {
  const { name, organizationName, shortLink, contestantCount } = election;
  const { status, event, date, color } = election;
  const day = new Date(date);

  return (
    <li className={styles.card}>
      <SoftDial ring={color} variant="small">
        <div className={styles.date}>
          <span className={styles.event}>{event}</span>
          <time dateTime={date} className={styles.day}>
            {format(day, "MMM d")}
            {!isThisYear(day) && (
              <span className={styles.year}> {format(day, "yyyy")}</span>
            )}
          </time>
        </div>
      </SoftDial>
      <div className={styles.text}>
        <h2 className={styles.name}>{name}</h2>
        {organizationName && (
          <p className={styles.organization}>{organizationName}</p>
        )}
        <p className={styles.status}>
          <strong>{status}</strong>,{" "}
          {contestantCount === 0
            ? "no contestants yet"
            : describeCount(contestantCount, "contestant")}
        </p>
      </div>
      <PillLink
        to={`/${shortLink}/contestants`}
        aria-label={`View Profiles for ${name}`}
        isStrong
      >
        View Profiles
        <ChevronRight size={18} aria-hidden="true" />
      </PillLink>
    </li>
  );
}
