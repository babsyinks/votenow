import { act, renderHook } from "@testing-library/react";
import { useAxios } from "hooks/useAxios";
import { toast } from "sonner";
import { vi } from "vitest";

import { useChangeRequest } from "../useChangeRequest";

vi.mock("hooks/useAxios");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const clearRequestError = vi.fn();
const triggerRequest = vi.fn();
const request = { params: { method: "POST", url: "/api/v1/election/" } };

const mockError = (error: { message: string } | null) =>
  vi.mocked(useAxios).mockReturnValue({
    response: null,
    error,
    triggerRequest,
    clearError: clearRequestError,
  });

describe("useChangeRequest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    triggerRequest.mockResolvedValue({ id: "1" });
  });

  it("says why a change failed in a toast when it has a title for one", () => {
    mockError({ message: "Database is down" });
    renderHook(() => useChangeRequest("Nothing was deleted"));
    expect(toast.error).toHaveBeenCalledWith("Nothing was deleted", {
      description: "Database is down",
    });
  });

  it("leaves it to the form to say why a change failed without a title", () => {
    mockError({ message: "Database is down" });
    const { result } = renderHook(() => useChangeRequest());
    expect(result.current.errorMessage).toBe("Database is down");
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("forgets the last problem when another change is sent", async () => {
    mockError(null);
    const { result } = renderHook(() => useChangeRequest());
    expect(result.current.errorMessage).toBeUndefined();
    act(() => result.current.showError("Please enter a name"));
    expect(result.current.errorMessage).toBe("Please enter a name");

    await act(() => result.current.send(request, "Saved"));
    expect(result.current.errorMessage).toBeUndefined();
    expect(clearRequestError).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith("Saved");
  });
});
