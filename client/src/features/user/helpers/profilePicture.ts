// The server accepts the same types.
export const PICTURE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Says why a file can't be a profile picture. Returns an empty text when it can. */
export const getPictureProblem = ({ type }: File): string =>
  PICTURE_TYPES.includes(type) ? "" : "Choose a JPG, PNG or WebP picture.";
