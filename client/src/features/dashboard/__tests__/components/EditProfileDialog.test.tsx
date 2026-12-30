import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useAxios } from "hooks/useAxios";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

import DashboardBanner from "../../components/DashboardBanner";

vi.mock("hooks/useAxios");
vi.mock("features/auth/components/SignOutButton", () => ({
  default: () => null,
}));

const user = {
  username: "ada",
  firstname: "Ada",
  lastname: "Obi",
  email: "ada@example.com",
  role: "user" as const,
  picture: null,
};

const triggerRequest = vi.fn();

const openDialog = () => {
  render(<DashboardBanner user={user} canManageElections activeCount={0} />, {
    wrapper: MemoryRouter,
  });
  fireEvent.click(screen.getByRole("button", { name: "Edit profile" }));
};

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const choosePicture = (fileType: string, size = 10) => {
  const file = new File([new Uint8Array(size)], "ada", { type: fileType });
  fireEvent.change(screen.getByLabelText("Picture (optional)"), {
    target: { files: [file] },
  });
};

const save = () =>
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

const getSentForm = (): FormData =>
  triggerRequest.mock.calls[0][0].params.data as FormData;

describe("EditProfileDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAxios).mockReturnValue({
      response: null,
      error: null,
      triggerRequest,
      clearError: vi.fn(),
    });
  });

  it("saves a new name and shows it on the dashboard", async () => {
    triggerRequest.mockResolvedValue({
      user: { ...user, firstname: "Adaeze", lastname: "Eze" },
    });
    openDialog();
    expect(screen.getByLabelText("First name")).toHaveValue("Ada");
    expect(screen.getByLabelText("Last name")).toHaveValue("Obi");

    type("First name", "Adaeze");
    type("Last name", "Eze");
    save();

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(
      screen.getByRole("heading", { name: "Welcome back, Adaeze" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Adaeze Eze")).toBeInTheDocument();
    expect(screen.getByText("AE")).toBeInTheDocument();
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "PATCH",
        url: "/api/v1/profile",
        data: expect.any(FormData),
      },
      useDefaultJsonHeader: false,
    });
    expect(Object.fromEntries(getSentForm())).toEqual({
      firstname: "Adaeze",
      lastname: "Eze",
    });
  });

  // jsdom leaves files chosen by a test out of forms, so only the check of the file is tested.
  it("accepts a picture of several MB", async () => {
    triggerRequest.mockResolvedValue({ user });
    openDialog();
    choosePicture("image/jpeg", 4 * 1024 * 1024);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    save();
    await waitFor(() => expect(triggerRequest).toHaveBeenCalledTimes(1));
  });

  it("refuses a file that isn't a picture until another is chosen", async () => {
    openDialog();
    choosePicture("application/pdf");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Choose a JPG, PNG or WebP picture.",
    );
    save();
    expect(triggerRequest).not.toHaveBeenCalled();

    choosePicture("image/png");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    save();
    await waitFor(() => expect(triggerRequest).toHaveBeenCalledTimes(1));
  });

  it("doesn't save without a name", () => {
    openDialog();
    type("Last name", "");
    save();
    expect(triggerRequest).not.toHaveBeenCalled();
  });

  it("stays open with the new details and says why when saving fails", async () => {
    triggerRequest.mockResolvedValue(null);
    vi.mocked(useAxios).mockReturnValue({
      response: null,
      error: { message: "Database is down" },
      triggerRequest,
      clearError: vi.fn(),
    });
    openDialog();
    type("First name", "Adaeze");
    save();

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Save changes" }),
      ).toBeEnabled(),
    );
    expect(screen.getByLabelText("First name")).toHaveValue("Adaeze");
    expect(screen.getByRole("alert")).toHaveTextContent("Database is down");
  });
});
