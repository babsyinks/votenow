/**
 * Compares positions by name only, because "President" and "president" are one position on the
 * ballot.
 */
export const isSamePosition = (position: string, other: string): boolean =>
  position.toLowerCase() === other.toLowerCase();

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

/**
 * Lists every position of an election once, in the order voters see them. It includes those in the
 * saved order that have no contestants, which a ballot leaves out.
 */
export const listPositions = (
  ballot: { position: string }[],
  positionOrder?: string[] | null,
): string[] => {
  const names = [
    ...(positionOrder ?? []),
    ...ballot.map(({ position }) => position),
  ];
  return names.filter(
    (name, index) =>
      names.findIndex((other) => isSamePosition(other, name)) === index,
  );
};
