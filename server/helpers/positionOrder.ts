/**
 * Sorts a ballot by an election's saved order of positions, ignoring case. Positions that aren't in
 * the saved order come last, and keep their order among themselves.
 */
export const sortByPositionOrder = <T extends { position: string }>(
  ballot: T[],
  positionOrder?: string[] | null,
): T[] => {
  if (!positionOrder?.length) return ballot;
  const places = new Map(
    positionOrder.map((position, place) => [position.toLowerCase(), place]),
  );
  const placeOf = ({ position }: T) =>
    places.get(position.toLowerCase()) ?? positionOrder.length;
  return [...ballot].sort((a, b) => placeOf(a) - placeOf(b));
};
