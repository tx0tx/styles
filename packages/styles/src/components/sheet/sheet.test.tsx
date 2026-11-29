import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./sheet.tsx";

function Fixture({ snapPoints }: { snapPoints?: number[] }) {
  return (
    <Sheet {...(snapPoints ? { snapPoints } : {})}>
      <SheetTrigger>Open sheet</SheetTrigger>
      <SheetContent showClose closeLabel="Dismiss">
        <SheetTitle>Order details</SheetTitle>
      </SheetContent>
    </Sheet>
  );
}

describe("Sheet", () => {
  it("opens as a dialog named by its title", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Open sheet" }));
    expect(await screen.findByRole("dialog", { name: "Order details" })).toBeInTheDocument();
  });

  it("closes with the translated close button and returns focus to the trigger", async () => {
    render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Open sheet" });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("opens with snap points set", async () => {
    render(<Fixture snapPoints={[0.4, 1]} />);
    await userEvent.click(screen.getByRole("button", { name: "Open sheet" }));
    expect(await screen.findByRole("dialog")).toHaveAttribute("data-snap");
  });
});
