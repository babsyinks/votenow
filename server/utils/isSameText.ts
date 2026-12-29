import crypto from "crypto";

/** Compares secrets without revealing, by how long it takes, how much of them matches. */
export const isSameText = (given: string, expected: string): boolean => {
  const [givenBytes, expectedBytes] = [given, expected].map((text) =>
    Buffer.from(text),
  );
  return (
    givenBytes.length === expectedBytes.length &&
    crypto.timingSafeEqual(givenBytes, expectedBytes)
  );
};

export default isSameText;
