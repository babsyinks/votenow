import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "features/election-manager-dashboard/components/ui/Avatar";
import { cn } from "features/election-manager-dashboard/lib/utils";
import type { BallotContestant } from "features/election-manager-dashboard/types/election.type";

interface ContestantAvatarProps {
  contestant: BallotContestant;
  className?: string;
}

/** A contestant's picture, or their initials when they have none or it can't load. */
export const ContestantAvatar = ({
  contestant: { firstname, surname, picture },
  className,
}: ContestantAvatarProps) => (
  <Avatar className={cn(className)} aria-hidden="true">
    {picture && <AvatarImage src={picture} alt="" className="object-cover" />}
    <AvatarFallback className="bg-primary text-sm font-bold uppercase text-white">
      {firstname.charAt(0)}
      {surname.charAt(0)}
    </AvatarFallback>
  </Avatar>
);
