import { act, renderHook } from "@testing-library/react";
import { shrinkPicture } from "features/user/helpers/shrinkPicture";
import { useAxios } from "hooks/useAxios";
import { toast } from "sonner";
import { vi } from "vitest";

import { useSaveProfile } from "../../hooks/useSaveProfile";

vi.mock("hooks/useAxios");
vi.mock("features/user/helpers/shrinkPicture");
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const user = { username: "ada", firstname: "Ada", lastname: "Obi" };
const picture = new File(["a heavy picture"], "ada.png");
const smallPicture = new File(["small"], "picture.jpg");
const triggerRequest = vi.fn();

const createForm = (chosen: File) => {
  const form = new FormData();
  form.set("firstname", "Ada");
  form.set("picture", chosen);
  return form;
};

const getSentPicture = () =>
  triggerRequest.mock.calls[0][0].params.data.get("picture");

describe("useSaveProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    triggerRequest.mockResolvedValue({ user });
    vi.mocked(useAxios).mockReturnValue({
      response: null,
      error: null,
      triggerRequest,
      clearError: vi.fn(),
    });
  });

  it("sends the smaller picture, and is busy while it is being made", async () => {
    let finishShrinking = (_: File) => {};
    vi.mocked(shrinkPicture).mockReturnValue(
      new Promise((resolve) => (finishShrinking = resolve)),
    );
    const { result } = renderHook(() => useSaveProfile());

    let saving: Promise<unknown> = Promise.resolve();
    act(() => {
      saving = result.current.saveProfile(createForm(picture));
    });
    expect(result.current.isSaving).toBe(true);
    expect(triggerRequest).not.toHaveBeenCalled();

    await act(async () => {
      finishShrinking(smallPicture);
      expect(await saving).toEqual(user);
    });
    expect(shrinkPicture).toHaveBeenCalledWith(
      expect.objectContaining({ size: picture.size }),
    );
    expect(getSentPicture()).toHaveProperty("size", smallPicture.size);
    expect(result.current.isSaving).toBe(false);
  });

  it("sends no picture when none was chosen", async () => {
    const { result } = renderHook(() => useSaveProfile());
    await act(() => result.current.saveProfile(createForm(new File([], ""))));
    expect(shrinkPicture).not.toHaveBeenCalled();
    expect(getSentPicture()).toBeNull();
  });

  it("says so and sends nothing when the picture can't be opened", async () => {
    vi.mocked(shrinkPicture).mockRejectedValue(new Error("broken"));
    const { result } = renderHook(() => useSaveProfile());

    await act(async () => {
      expect(await result.current.saveProfile(createForm(picture))).toBeNull();
    });

    expect(result.current.errorMessage).toBe(
      "This picture can't be opened. Choose another one.",
    );
    expect(toast.error).not.toHaveBeenCalled();
    expect(triggerRequest).not.toHaveBeenCalled();
    expect(result.current.isSaving).toBe(false);
  });
});
