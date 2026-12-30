/** Returns a part of the votes as a whole percentage, e.g. "67%". */
export const formatShare = (share: number) => `${Math.round(share * 100)}%`;
