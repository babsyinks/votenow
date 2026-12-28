import { cloudinary } from "../middleware/uploadMedia";
import generateCustomError from "../utils/generateCustomError";
import logger from "../utils/logger";

interface UploadError {
  message: string;
  http_code?: number;
}

const upload = (userId: string, picture: Buffer): Promise<string> =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "profile-pictures",
          public_id: userId, // One picture per user, so a new one replaces the last
          invalidate: true,
          allowed_formats: ["jpg", "png", "webp"], // Checks what the file really is
          format: "webp",
          transformation: [{ width: 300, height: 300, crop: "fill" }],
        },
        (error?: UploadError, saved?: { secure_url: string }) =>
          saved ? resolve(saved.secure_url) : reject(error),
      )
      .end(picture);
  });

/**
 * Stores a user's profile picture in place of their last one, and returns its URL.
 */
export const saveProfilePicture = async (
  userId: string,
  picture: Buffer,
): Promise<string> => {
  try {
    return await upload(userId, picture);
  } catch (error) {
    // Cloudinary's own messages can describe our account, so users never see them.
    logger.error(error);
    return (error as UploadError | undefined)?.http_code === 400
      ? generateCustomError("This file isn't a picture we can open", 400)
      : generateCustomError(
          "Could not save your picture. Try again later",
          502,
        );
  }
};

export default saveProfilePicture;
