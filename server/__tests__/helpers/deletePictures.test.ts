import { v2 } from "cloudinary";

import { deletePictures } from "../../helpers/deletePictures";
import { cloudinary } from "../../middleware/uploadMedia";
import logger from "../../utils/logger";

jest.mock("../../middleware/uploadMedia", () => ({
  cloudinary: { api: { delete_resources: jest.fn() } },
}));
jest.mock("../../utils/logger", () => ({ error: jest.fn() }));

const deleteResources = cloudinary.api.delete_resources as jest.Mock;

/** The URL that Cloudinary gives a picture with this public ID. */
const urlOf = (publicId: string): string =>
  (v2 as { url: (id: string, options: object) => string }).url(publicId, {
    cloud_name: "demo",
    secure: true,
    version: 1766000000,
    format: "png",
    analytics: false, // The URLs of uploads don't have the SDK's usage statistics either
  });

describe("deletePictures", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    deleteResources.mockResolvedValue({});
  });

  it("finds the public IDs in the URLs, whatever the files were called", async () => {
    const publicIds = [
      "uploads/1766000000000_ada",
      "uploads/1766000000000_Ada Obi (1)",
      "uploads/1766000000000_Adébáyọ̀",
    ];

    await deletePictures(publicIds.map(urlOf));

    expect(deleteResources.mock.calls).toEqual([
      [publicIds, { invalidate: true }],
    ]);
  });

  it("asks Cloudinary for nothing when there are no pictures of ours", async () => {
    await deletePictures([
      "",
      "old.png",
      "https://example.com/image/upload/v1/uploads/ada.png",
      "https://res.cloudinary.com/demo/image/upload/v1/uploads/%E0%A4%A.png",
    ]);

    expect(deleteResources).not.toHaveBeenCalled();
  });

  it("deletes many pictures in batches, and goes on when one fails", async () => {
    const publicIds = Array.from({ length: 201 }, (_, i) => `uploads/${i}`);
    deleteResources.mockRejectedValueOnce({ error: { message: "Try later" } });

    await deletePictures(publicIds.map(urlOf));

    const batches = deleteResources.mock.calls.map(([ids]: [string[]]) => ids);
    expect(batches.map(({ length }) => length)).toEqual([100, 100, 1]);
    expect(batches.flat()).toEqual(publicIds);
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringMatching(/Try later.*uploads\/0, .*uploads\/99$/),
    );
  });

  it("logs errors that aren't Cloudinary's own", async () => {
    deleteResources.mockRejectedValue(new Error("Offline"));

    await expect(deletePictures([urlOf("uploads/ada")])).resolves.toBe(
      undefined,
    );
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining("Offline"),
    );
  });
});
