import { renderHook } from "@testing-library/react";
import useStatusOfElectionRedirect from "features/auth/hooks/useStatusOfElectionRedirect";
import { useSelector } from "react-redux";
import { vi } from "vitest";

vi.mock("react-redux", () => ({
  useSelector: vi.fn(),
}));

describe("useStatusOfElectionRedirect", () => {
  const mockUseSelector = vi.mocked(useSelector);

  beforeEach(() => {
    mockUseSelector.mockReset();
  });

  it("returns an empty string if user is not authenticated", () => {
    mockUseSelector
      .mockImplementationOnce(() => false)
      .mockImplementationOnce(() => false);

    const { result } = renderHook(() => useStatusOfElectionRedirect());

    expect(result.current).toBe("");
  });

  it('returns "/dashboard" for an authenticated user', () => {
    mockUseSelector
      .mockImplementationOnce(() => true)
      .mockImplementationOnce(() => false);

    const { result } = renderHook(() => useStatusOfElectionRedirect());

    expect(result.current).toBe("/dashboard");
  });

  it('returns "/admin" for an authenticated admin', () => {
    mockUseSelector
      .mockImplementationOnce(() => true)
      .mockImplementationOnce(() => true);

    const { result } = renderHook(() => useStatusOfElectionRedirect());

    expect(result.current).toBe("/admin");
  });

  it.each([
    [
      "a user",
      false,
      "/election-manager-dashboard",
      "/election-manager-dashboard",
    ],
    ["a user", false, "/abc/vote", "/abc/vote"],
    ["an admin", true, "/abc/vote", "/abc/vote"],
    ["an admin", true, "/election-manager-dashboard", "/admin"],
  ])("sends %s (admin: %s) who came from %s to %s", (_, isAdmin, from, to) => {
    mockUseSelector
      .mockImplementationOnce(() => true)
      .mockImplementationOnce(() => isAdmin);

    const { result } = renderHook(() => useStatusOfElectionRedirect(from));

    expect(result.current).toBe(to);
  });
});
