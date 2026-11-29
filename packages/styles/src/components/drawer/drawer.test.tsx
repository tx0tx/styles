import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  type DrawerProps,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer.tsx";

function Fixture(props: Omit<DrawerProps, "children">) {
  return (
    <Drawer {...props}>
      <DrawerTrigger>Open filters</DrawerTrigger>
      <DrawerContent closeLabel="Dismiss">
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the list.</DrawerDescription>
      </DrawerContent>
    </Drawer>
  );
}

describe("Drawer", () => {
  it("opens as a dialog named by its title", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Open filters" }));
    expect(await screen.findByRole("dialog", { name: "Filters" })).toBeInTheDocument();
  });

  it("closes with the translated close button and returns focus to the trigger", async () => {
    render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Open filters" });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("closes on Escape", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Open filters" }));
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("slides from the physical edge that matches the logical side", async () => {
    render(<Fixture side="start" />);
    await userEvent.click(screen.getByRole("button", { name: "Open filters" }));
    expect(await screen.findByRole("dialog")).toHaveAttribute("data-swipe-direction", "left");
  });
});
