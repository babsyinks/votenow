import ElectionGate from "features/contestants/components/ElectionGate";

/** Loads an election's contestants for the pages about them, and checks who may see them. */
export default function ElectionContestantsLayout() {
  return <ElectionGate />;
}
