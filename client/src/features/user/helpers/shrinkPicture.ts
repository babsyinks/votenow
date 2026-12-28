const MAX_PICTURE_SIZE = 500 * 1024; // 500 KB, the most that the server accepts
const MAX_SIDE = 600; // Even the most detailed picture fits in 500 KB at this size
const JPEG_QUALITY = 0.85;

/** Draws the middle of a picture, which is also the part that the server keeps, as a square. */
const drawSquare = (image: HTMLImageElement): HTMLCanvasElement => {
  const { naturalWidth: width, naturalHeight: height } = image;
  const croppedSide = Math.min(width, height);
  const side = Math.min(croppedSide, MAX_SIDE);
  const canvas = document.createElement("canvas");
  canvas.width = side;
  canvas.height = side;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw pictures");
  context.fillStyle = "white"; // See-through parts would turn black in a JPEG
  context.fillRect(0, 0, side, side);
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    (width - croppedSide) / 2,
    (height - croppedSide) / 2,
    croppedSide,
    croppedSide,
    0,
    0,
    side,
    side,
  );
  return canvas;
};

/**
 * Makes a picture that is too heavy for the server light enough. Others are returned as they are.
 * Rejects when the picture can't be opened.
 */
export const shrinkPicture = async (picture: File): Promise<File> => {
  if (picture.size <= MAX_PICTURE_SIZE) return picture;

  const url = URL.createObjectURL(picture);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = drawSquare(image);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
    );
    if (!blob) throw new Error("The picture could not be made smaller");
    return new File([blob], "picture.jpg", { type: blob.type });
  } finally {
    URL.revokeObjectURL(url);
  }
};
