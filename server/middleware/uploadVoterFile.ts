import multer from "multer";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

/** Keeps the file in memory: it holds personal data and is only needed to read the voters. */
export const uploadVoterFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
});

export default uploadVoterFile;
