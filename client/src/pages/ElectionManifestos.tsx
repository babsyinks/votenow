import ContestantsByPosition from "features/contestants/components/ContestantsByPosition";

/** Lists an election's contestants, with links to their manifestos. */
export default function ElectionManifestos() {
  return <ContestantsByPosition topic="manifesto" />;
}
