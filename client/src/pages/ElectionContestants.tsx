import ContestantsByPosition from "features/contestants/components/ContestantsByPosition";

/** Lists an election's contestants, with links to their profiles. */
export default function ElectionContestants() {
  return <ContestantsByPosition topic="profile" />;
}
