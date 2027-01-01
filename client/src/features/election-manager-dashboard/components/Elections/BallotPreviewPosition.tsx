import type { BallotPosition } from "features/election-manager-dashboard/types/election.type";

import { ContestantAvatar } from "./ContestantAvatar";

interface BallotPreviewPositionProps extends BallotPosition {
  /** Where the position comes on the ballot, e.g. "1 of 3". */
  place: string;
}

const PILL_CLASS_NAME =
  "flex min-h-10 flex-1 items-center justify-center rounded-full text-sm font-bold";

export const BallotPreviewPosition = ({
  position,
  contestants,
  place,
}: BallotPreviewPositionProps) => (
  <div className="flex flex-col gap-3">
    <div className="flex items-baseline justify-between gap-3">
      <h4 className="min-w-0 break-words text-lg font-bold">{position}</h4>
      <span className="shrink-0 text-sm text-muted-foreground">{place}</span>
    </div>
    <ul className="flex flex-col gap-3">
      {contestants.map((contestant) => (
        <li
          key={contestant.contestant_id}
          className="flex flex-col gap-3 rounded-[18px] border bg-white p-4"
        >
          <div className="flex items-center gap-3">
            <ContestantAvatar contestant={contestant} className="size-12" />
            <span className="min-w-0 break-words text-[17px] font-bold capitalize">
              {contestant.firstname} {contestant.surname}
            </span>
          </div>
          <div className="flex gap-2" aria-hidden="true">
            <span className={`${PILL_CLASS_NAME} bg-blue-100 text-blue-900`}>
              Manifesto
            </span>
            <span className={`${PILL_CLASS_NAME} bg-blue-100 text-blue-900`}>
              Profile
            </span>
            <span className={`${PILL_CLASS_NAME} bg-primary text-white`}>
              Vote
            </span>
          </div>
        </li>
      ))}
    </ul>
  </div>
);
