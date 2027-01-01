import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AuthAlternativeAccessMeansProps } from "features/auth/components/AuthAlternativeAccessMeans";
import { AuthButtonProps } from "features/auth/components/AuthButton";
import SignInForm from "features/auth/components/signIn/SignInForm";
import { AuthFieldBaseProps } from "features/auth/types/authFieldTypes";
import {
  userAuthenticated,
  userNotAuthenticated,
} from "features/auth/userAuthSlice";
import { setUserInfo } from "features/user/userSlice";
import { vi } from "vitest";

import { mockResponseType, mockErrorType } from "../types/authResults";

const mockDispatch = vi.fn();
vi.mock("react-redux", () => ({
  useDispatch: () => mockDispatch,
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ state: null }),
}));

const mockTriggerRequest = vi.fn();
const mockUser = { username: "john", userId: "1", role: "user" };
let mockResponse: mockResponseType = { user: mockUser };
let mockError: mockErrorType = null;
const mockClearError = vi.fn();

vi.mock("hooks/useAxios", () => ({
  useAxios: () => ({
    triggerRequest: mockTriggerRequest,
    response: mockResponse,
    error: mockError,
    clearError: mockClearError,
  }),
}));

let mockRedirect = "";

vi.mock("features/auth/hooks/useStatusOfElectionRedirect", () => ({
  __esModule: true,
  default: () => mockRedirect,
}));

vi.mock("features/auth/components/AuthFieldUser", () => ({
  default: ({ value, onChange, placeholder }: AuthFieldBaseProps) => (
    <input value={value} onChange={onChange} placeholder={placeholder} />
  ),
}));
vi.mock("features/auth/components/AuthFieldPassword", () => ({
  default: ({ value, onChange }: AuthFieldBaseProps) => (
    <input
      type="password"
      value={value}
      onChange={onChange}
      placeholder="Password"
    />
  ),
}));
vi.mock("features/auth/components/AuthButton", () => ({
  default: ({ onClick, disabled, children }: AuthButtonProps) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));
vi.mock("features/auth/components/AuthAlternativeAccessMeans", () => ({
  default: ({ btnLabel }: AuthAlternativeAccessMeansProps) => (
    <button>{btnLabel}</button>
  ),
}));

describe("SignInForm", () => {
  beforeEach(() => {
    mockTriggerRequest.mockClear();
    mockDispatch.mockClear();
    mockNavigate.mockClear();
    mockClearError.mockClear();
  });

  it("renders all fields and buttons", () => {
    render(<SignInForm />);

    expect(
      screen.getByPlaceholderText(/username or email/i),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /forgot password\?/i }),
    ).toBeInTheDocument();
  });

  it("enables Sign In button when both fields are filled", () => {
    render(<SignInForm />);

    fireEvent.change(screen.getByPlaceholderText(/username or email/i), {
      target: { value: "user@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "Password123!" },
    });

    expect(screen.getByRole("button", { name: /sign in/i })).toBeEnabled();
  });

  it("triggers sign in request with email", async () => {
    render(<SignInForm />);

    fireEvent.change(screen.getByPlaceholderText(/username or email/i), {
      target: { value: "user@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(mockTriggerRequest).toHaveBeenCalledWith({
        params: {
          method: "POST",
          url: "/api/v1/auth/signin",
          data: {
            email: "user@example.com",
            password: "Password123!",
          },
        },
      });
    });
  });

  it("triggers sign in request with username", async () => {
    render(<SignInForm />);

    fireEvent.change(screen.getByPlaceholderText(/username or email/i), {
      target: { value: "myusername" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "Secretpass1" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(mockTriggerRequest).toHaveBeenCalledWith({
        params: {
          method: "POST",
          url: "/api/v1/auth/signin",
          data: {
            username: "myusername",
            password: "Secretpass1",
          },
        },
      });
    });
  });

  it("redirects if useStatusOfElectionRedirect returns a path", () => {
    mockRedirect = "/vote";
    render(<SignInForm />);
    expect(mockNavigate).toHaveBeenCalledWith("/vote", { replace: true });
  });

  it("dispatches user info and user authenticated actions on successful sign in", async () => {
    render(<SignInForm />);

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(setUserInfo(mockUser));
    });
    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(userAuthenticated(mockUser));
    });
  });

  it("dispatches userNotAuthenticated and shows the error until a field is changed", async () => {
    mockResponse = null;
    mockError = { message: "Invalid credentials" };

    render(<SignInForm />);

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(userNotAuthenticated());
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid credentials");

    expect(mockClearError).not.toHaveBeenCalled();
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "Another1!" },
    });
    expect(mockClearError).toHaveBeenCalled();
  });
});
