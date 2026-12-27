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
});
