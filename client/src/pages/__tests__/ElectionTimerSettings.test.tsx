import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { useToastMessage } from "hooks/useToastMessage";
import { useSelector, useDispatch } from "react-redux";
import ElectionTimerSettings from "pages/ElectionTimerSettings";
import { fetchThenSetCurrentTimerStatus } from "features/timer/timerSlice";
import type { UseToastMessageReturn } from "hooks/useToastMessage";
import { vi, type Mock } from "vitest";

const mockNavigate = vi.fn();
const mockDispatch = vi.fn();

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
  MemoryRouter: ({ children }: { children: React.ReactElement }) => (
    <div>{children}</div>
  ),
}));

vi.mock("react-redux", () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock("hooks/useToastMessage", () => ({
  useToastMessage: vi.fn(),
}));

vi.mock("features/timer/timerSlice", () => ({
  fetchThenSetCurrentTimerStatus: vi.fn(() => ({
    type: "mock/fetchThenSetCurrentTimerStatus",
  })),
  setTimerData: vi.fn((data) => ({ type: "mock/setTimerData", payload: data })),
}));

vi.mock("features/admin/components/AdminElectionSetup", () => ({
  default: ({ onElectionSelected }: { onElectionSelected: (id: string) => void }) => (
    <button onClick={() => onElectionSelected("election-1")}>
      Choose election
    </button>
  ),
}));

vi.mock(
  "features/timer/components/timerSettings/ElectionTimerSettingsForm",
  () => ({ default: () => <div data-testid="mock-timer-form">Timer Settings Form</div> }),
);

vi.mock(
  "features/timer/components/timerSettings/ElectionTimerSettingsButtons",
  () => ({ default: () => (
    <div data-testid="mock-timer-buttons">Timer Settings Buttons</div>
  ) }),
);

vi.mock(
  "components/ui/ToastMessage",
  () => ({ default: (props: UseToastMessageReturn) => (
    <div data-testid="mock-toast">Toast: {props.toast?.message}</div>
  ) }),
);

const mockedFetchThenSetCurrentTimerStatus = vi.mocked(
  fetchThenSetCurrentTimerStatus,
);

describe("ElectionTimerSettings Component", () => {
  beforeEach(() => {
    (useDispatch as Mock).mockReturnValue(mockDispatch);
    (useSelector as Mock).mockImplementation((selectorFn) => {
      if (selectorFn.name === "userIsAdmin") return true;
      return selectorFn();
    });

    (useToastMessage as Mock).mockReturnValue({
      toast: { message: "Test toast message" },
      triggerSuccessToast: vi.fn(),
      triggerFailureToast: vi.fn(),
      toastDetailsSet: () => true,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("asks for an election before showing the timer settings", () => {
    render(<ElectionTimerSettings />);

    expect(screen.getByText("Choose election")).toBeInTheDocument();
    expect(screen.queryByTestId("mock-timer-form")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mock-timer-buttons")).not.toBeInTheDocument();
    expect(mockedFetchThenSetCurrentTimerStatus).not.toHaveBeenCalled();
  });

  it("renders timer settings layout for the chosen election", () => {
    render(<ElectionTimerSettings />);
    fireEvent.click(screen.getByText("Choose election"));

    expect(screen.getByTestId("mock-timer-form")).toBeInTheDocument();
    expect(screen.getByTestId("mock-timer-buttons")).toBeInTheDocument();
    expect(screen.getByTestId("mock-toast")).toHaveTextContent(
      "Test toast message",
    );
  });

  it("fetches the timer of the chosen election", () => {
    const mockAction = { type: "mock/fetchThenSetCurrentTimerStatus" } as any;
    mockedFetchThenSetCurrentTimerStatus.mockReturnValue(mockAction);

    render(<ElectionTimerSettings />);
    fireEvent.click(screen.getByText("Choose election"));

    expect(mockedFetchThenSetCurrentTimerStatus).toHaveBeenCalledWith(
      "election-1",
    );
    expect(mockDispatch).toHaveBeenCalledWith(mockAction);
  });

  it("redirects to home if user is not admin", () => {
    (useSelector as Mock).mockImplementation(() => false); // Not admin
    render(<ElectionTimerSettings />);
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });
});
