import { vi } from "vitest";

import { shrinkPicture } from "../../helpers/shrinkPicture";

const LIMIT = 500 * 1024;
const createPicture = (size: number) =>
  new File([new Uint8Array(size)], "ada.png", { type: "image/png" });

/** jsdom can't open or draw pictures, so this stands in for the browser. */
const fakeBrowser = ({ width = 4000, height = 3000, opens = true } = {}) => {
  const context = { fillRect: vi.fn(), drawImage: vi.fn() };
  const revokeObjectURL = vi.fn();
  vi.stubGlobal(
    "Image",
    class {
      naturalWidth = width;
      naturalHeight = height;
      decode = () =>
        opens ? Promise.resolve() : Promise.reject(new Error("broken"));
    },
  );
  vi.stubGlobal(
    "URL",
    Object.assign(URL, { createObjectURL: () => "blob:ada", revokeObjectURL }),
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as RenderingContext,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
    (done, type) => done(new Blob(["small"], { type })),
  );
  return { context, revokeObjectURL };
};

describe("shrinkPicture", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("leaves a picture of up to 500 KB as it is", async () => {
    const picture = createPicture(LIMIT);
    expect(await shrinkPicture(picture)).toBe(picture);
  });

  it.each([
    ["the middle of a wide picture", 4000, 3000, [500, 0, 3000, 3000], 600],
    ["the middle of a tall picture", 3000, 4000, [0, 500, 3000, 3000], 600],
    ["a small one without enlarging it", 400, 400, [0, 0, 400, 400], 400],
  ])("draws %s", async (_, width, height, source, side) => {
    const { context, revokeObjectURL } = fakeBrowser({ width, height });

    const small = await shrinkPicture(createPicture(LIMIT + 1));

    expect(small).toMatchObject({ name: "picture.jpg", type: "image/jpeg" });
    expect(small.size).toBe("small".length);
    expect(context.drawImage).toHaveBeenCalledWith(
      expect.anything(),
      ...source,
      ...[0, 0, side, side],
    );
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:ada");
  });

  it("rejects a file that can't be opened", async () => {
    const { revokeObjectURL } = fakeBrowser({ opens: false });
    await expect(shrinkPicture(createPicture(LIMIT + 1))).rejects.toThrow();
    expect(revokeObjectURL).toHaveBeenCalled();
  });
});
