import { cloudinary } from "../middleware/uploadMedia";
import logger from "../utils/logger";

/** The most pictures Cloudinary deletes in one request. */
const MAX_PER_REQUEST = 100;

/** Matches the public ID in a Cloudinary URL: what follows the version, without the extension. */
const PUBLIC_ID =
  /^https?:\/\/res\.cloudinary\.com\/.+\/image\/upload\/(?:.+\/)?v\d+\/(.+)\.\w+$/;

const getPublicId = (url: string): string | undefined => {
  const publicId = PUBLIC_ID.exec(url)?.[1];
  try {
    return publicId && decodeURIComponent(publicId);
  } catch {
    return undefined; // The URL isn't encoded properly, so it can't be one Cloudinary gave us.
  }
};

const deleteBatch = async (publicIds: string[]): Promise<void> => {
  try {
    await cloudinary.api.delete_resources(publicIds, {
      invalidate: true, // Removes the copies that Cloudinary's CDN keeps too
    });
  } catch (error) {
    // Cloudinary rejects with a plain object, which has the reason inside.
    const { error: reason = error } = (error ?? {}) as { error?: unknown };
    const { message } = (reason ?? {}) as { message?: string };
    const leftBehind = publicIds.join(", ");
    logger.error(
      `Could not delete pictures from Cloudinary: ${message}. Left behind: ${leftBehind}`,
    );
  }
};

/**
 * Deletes pictures from Cloudinary, given their URLs. Skips anything that isn't a Cloudinary URL,
 * such as the empty text of contestants without a picture.
 *
 * Call it once the records that use the pictures are gone for good. There is no need to wait for
 * it: it never throws, and logs the pictures that couldn't be deleted.
 */
export const deletePictures = async (urls: string[]): Promise<void> => {
  const publicIds = urls
    .map(getPublicId)
    .filter((publicId) => publicId !== undefined);

  for (let start = 0; start < publicIds.length; start += MAX_PER_REQUEST) {
    await deleteBatch(publicIds.slice(start, start + MAX_PER_REQUEST));
  }
};

export default deletePictures;
