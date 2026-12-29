import { render, screen } from "@testing-library/react";
import { BlockProps } from "components/ui/Block";
import HelpMeans from "features/help/components/HelpMeans";
import { HelpMeansWhatsAppProps } from "features/help/components/HelpMeansWhatsApp";
import { vi } from "vitest";

vi.mock("features/help/data/helpNums", () => ({
  default: ["2348051750010", "2349154549010"],
}));

vi.mock("components/ui/Block", () => ({
  default: ({ children, type, className }: BlockProps) => (
    <div data-testid="block" data-type={type} className={className}>
      {children}
    </div>
  ),
}));

vi.mock("features/help/components/HelpMeansWhatsApp", () => ({
  default: ({ phoneNumber, helpDeskSlot }: HelpMeansWhatsAppProps) => (
    <div
      data-testid={`whatsapp-${helpDeskSlot}`}
    >{`WhatsApp ${helpDeskSlot}: ${phoneNumber}`}</div>
  ),
}));

vi.mock("features/help/components/HelpMeansEmail", () => ({
  default: () => <div data-testid="email">Email Section</div>,
}));

describe("HelpMeans component", () => {
  it("renders both WhatsApp help desks and the email address", () => {
    render(<HelpMeans />);

    expect(screen.getByTestId("block")).toHaveClass("gap-1p5r mb-1p5r");

    const whatsapp1 = screen.getByTestId("whatsapp-1");
    const whatsapp2 = screen.getByTestId("whatsapp-2");
    expect(whatsapp1).toHaveTextContent("WhatsApp 1: 2348051750010");
    expect(whatsapp2).toHaveTextContent("WhatsApp 2: 2349154549010");

    const email = screen.getByTestId("email");
    expect(email).toBeInTheDocument();
  });
});
