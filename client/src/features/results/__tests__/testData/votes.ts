import type { ElectionCategory } from "features/election/types/electionCategoryType";

/** Makes a position with contestants who each got a number of votes. */
export const createPosition = (
  position: string,
  votes: Record<string, number>,
): ElectionCategory => ({
  position,
  positionVotes: Array.from(
    { length: Object.values(votes).reduce((sum, count) => sum + count, 0) },
    (_, voter) => `voter-${voter}`,
  ),
  contestants: Object.entries(votes).map(([name, count]) => {
    const [surname, firstname] = name.split(" ");
    return {
      contestant_id: name,
      surname,
      firstname,
      manifesto: "",
      picture: "",
      votes: Array<string>(count).fill("hidden"),
    };
  }),
});
