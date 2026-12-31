import type { ListedContestant } from "../types/electionContestantsTypes";

export const getContestantName = ({
  firstname,
  surname,
}: Pick<ListedContestant, "firstname" | "surname">) =>
  `${firstname} ${surname}`;
