import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useAxios } from "hooks/useAxios";
import { toast } from "sonner";
import { vi } from "vitest";

import { createElection } from "../../../__tests__/testData";
import { VotersSection } from "../VotersSection";

vi.mock("hooks/useAxios");
vi.mock("sonner", () => ({
  toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const VOTERS_URL = "/api/v1/election/voters";
const triggerRequest = vi.fn();
const onVotersChanged = vi.fn();

const renderSection = (
  emails: string[] | null,
  error: { message: string } | null = null,
) => {
  vi.mocked(useAxios).mockReturnValue({
    response: emails && { emails },
    error,
    triggerRequest,
    clearError: vi.fn(),
  });
  render(
    <VotersSection election={createElection()} onChange={onVotersChanged} />,
  );
};

describe("VotersSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    triggerRequest.mockResolvedValue({ addedCount: 1 });
  });

  it("explains that an election without a voter list is open to everyone", () => {
    renderSection([]);
    expect(triggerRequest).toHaveBeenCalledWith({
      params: { method: "GET", url: `${VOTERS_URL}?electionId=election-1` },
    });
    expect(
      screen.getByText(/anyone who signs in can vote/),
    ).toBeInTheDocument();
  });

  it("saves a voter, then loads the list again", async () => {
    renderSection([]);
    fireEvent.change(screen.getByLabelText("Voter's email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() => expect(onVotersChanged).toHaveBeenCalled());
    expect(triggerRequest.mock.calls.map(([{ params }]) => params)).toEqual([
      expect.objectContaining({ method: "GET" }),
      {
        method: "POST",
        url: VOTERS_URL,
        data: { electionId: "election-1", emails: ["ada@example.com"] },
      },
      expect.objectContaining({ method: "GET" }),
    ]);
    expect(toast.success).toHaveBeenCalledWith("ada@example.com can now vote");
    expect(screen.getByLabelText("Voter's email")).toHaveValue("");
  });

  it("switches to Voter IDs and Keys", async () => {
    renderSection([]);
    const choice = screen.getByRole("radio", { name: "Voter ID and Key" });
    expect(screen.getByRole("radio", { name: "Email account" })).toBeChecked();
    fireEvent.click(choice);

    await waitFor(() => expect(onVotersChanged).toHaveBeenCalled());
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "PATCH",
        url: "/api/v1/election/sign-in-method",
        data: { electionId: "election-1", signInMethod: "voter_key" },
      },
    });
  });

  it("removes a voter", async () => {
    renderSection(["ada@example.com", "ben@example.com"]);
    expect(screen.getByText("2 people can vote")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Remove ben@example.com" }),
    );

    await waitFor(() => expect(onVotersChanged).toHaveBeenCalled());
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "DELETE",
        url: VOTERS_URL,
        data: { electionId: "election-1", email: "ben@example.com" },
      },
    });
  });

  it("shows that only the button that was used is busy", async () => {
    let finish!: (response: null) => void;
    renderSection(["ada@example.com", "ben@example.com"]);
    triggerRequest.mockReturnValue(
      new Promise((resolve) => (finish = resolve)),
    );
    const isBusy = (name: string) =>
      screen.getByRole("button", { name }).getAttribute("aria-busy");
    fireEvent.click(
      screen.getByRole("button", { name: "Remove ben@example.com" }),
    );

    expect(isBusy("Remove ben@example.com")).toBe("true");
    expect(isBusy("Remove ada@example.com")).toBe("false");
    expect(isBusy("Add")).toBe("false");
    await act(async () => finish(null));
    expect(isBusy("Remove ben@example.com")).toBe("false");
  });

  it("imports a file and says how many rows were skipped", async () => {
    triggerRequest.mockResolvedValue({ addedCount: 40, skippedCount: 2 });
    renderSection([]);
    // Radix tabs open on mouse down.
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Import a file" }));
    fireEvent.submit(
      screen.getByRole("button", { name: "Import" }).closest("form")!,
    );

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith("40 voters added", {
        description: "Rows skipped because they have no valid email: 2",
      }),
    );
    expect(triggerRequest).toHaveBeenCalledWith({
      params: {
        method: "POST",
        url: `${VOTERS_URL}/import?electionId=election-1`,
        data: expect.any(FormData),
      },
      useDefaultJsonHeader: false,
    });
  });

  it("says why the list was not changed", async () => {
    triggerRequest.mockResolvedValue(null);
    renderSection([], { message: '"ada" is not an email address' });
    fireEvent.change(screen.getByLabelText("Voter's email"), {
      target: { value: "ada" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: "Add" }).closest("form")!,
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Add" })).toBeEnabled(),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      '"ada" is not an email address',
    );
    expect(screen.getByLabelText("Voter's email")).toHaveValue("ada");
    expect(screen.getByLabelText("Voter's email")).toBeInvalid();
    expect(onVotersChanged).not.toHaveBeenCalled();
  });

  it("offers to try again when the list can't be loaded", () => {
    renderSection(null, { message: "Network Error" });
    triggerRequest.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(triggerRequest).toHaveBeenCalledTimes(1);
  });
});
