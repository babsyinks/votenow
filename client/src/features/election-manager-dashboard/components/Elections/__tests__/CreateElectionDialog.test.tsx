import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import { useState } from "react";
import { Provider } from "react-redux";
import { vi } from "vitest";

import { CreateElectionDialog } from "../CreateElectionDialog";

import { store } from "@/app/rootReducer";

const refusal = "This organization already has an election with this name";
const originalAdapter = axios.defaults.adapter;
const onCreated = vi.fn();

const Page = () => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Provider store={store}>
      <button onClick={() => setIsOpen(true)}>Open</button>
      <CreateElectionDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        organizationId="organization-1"
        onCreated={onCreated}
      />
    </Provider>
  );
};

const submit = (name: string) => {
  const field = screen.getByLabelText("Election Name *");
  fireEvent.change(field, { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Create Election" }));
  return field;
};

describe("CreateElectionDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    axios.defaults.adapter = async (config) => {
      const response = { status: 409, data: { error: { message: refusal } } };
      throw Object.assign(new Error("Failed"), { config, response });
    };
    render(<Page />);
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it("asks for a name that isn't blank", () => {
    const field = submit("  ");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter an election name",
    );
    expect(field).toBeInvalid();
  });

  it("says why an election was refused until its name is changed", async () => {
    const field = submit("Exec");
    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(field).toHaveValue("Exec");
    expect(onCreated).not.toHaveBeenCalled();

    fireEvent.change(field, { target: { value: "Executives" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(field).toBeValid();
  });

  it("starts without the last problem when it is opened again", async () => {
    submit("Exec");
    await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
