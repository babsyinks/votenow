import multer from "multer";

import { CustomError } from "../utils/generateCustomError";

export const MAX_PICTURE_SIZE = 500 * 1024; // 500 KB
const PICTURE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Keeps the picture in memory, so one that is too heavy never replaces the user's last one. */
export const uploadProfilePicture = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PICTURE_SIZE },
  fileFilter: (_req, { mimetype }, done) => {
    if (PICTURE_TYPES.includes(mimetype)) done(null, true);
    else done(new CustomError("Choose a JPG, PNG or WebP picture", 400));
  },
}).single("picture");

export default uploadProfilePicture;
