import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../../../../tools/axe.ts";
import * as examples from "./context-menu.examples.tsx";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSubmenu,
  ContextMenuSubmenuTrigger,
  ContextMenuTrigger,
} from "./context-menu.tsx";

const EXAMPLES = Object.entries(examples) as [string, ComponentType][];
// Examples keep their own open delays (HoverCard up to 600 ms), so allow longer than the default wait.
const OPEN_TIMEOUT_MS = 3000;

function Fixture({ onRename = () => {} }: { onRename?: () => void }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger data-testid="region">Report.pdf</ContextMenuTrigger>
      <ContextMenuContent aria-label="File actions">
        <ContextMenuItem onClick={onRename}>Rename</ContextMenuItem>
        <ContextMenuItem tone="danger">Delete</ContextMenuItem>
        <ContextMenuCheckboxItem>Starred</ContextMenuCheckboxItem>
        <ContextMenuSubmenu>
          <ContextMenuSubmenuTrigger>Move to</ContextMenuSubmenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Archive</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenuSubmenu>
      </ContextMenuContent>
    </ContextMenu>
  );
}

describe("ContextMenu", () => {
  it("stays closed until the contextmenu event fires on the trigger", async () => {
    render(<Fixture />);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    fireEvent.contextMenu(screen.getByTestId("region"), { clientX: 40, clientY: 24 });
    expect(await screen.findByRole("menu", { name: "File actions" })).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Rename",
      "Delete",
      "Move to",
    ]);
  });

  it("runs the handler of the chosen item and closes", async () => {
    const onRename = vi.fn();
    render(<Fixture onRename={onRename} />);
    fireEvent.contextMenu(screen.getByTestId("region"));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Rename" }));
    expect(onRename).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("shares the menu item parts: danger tone and checkbox state work", async () => {
    render(<Fixture />);
    fireEvent.contextMenu(screen.getByTestId("region"));
    expect(await screen.findByRole("menuitem", { name: "Delete" })).toHaveAttribute(
      "data-tone",
      "danger",
    );
    const starred = screen.getByRole("menuitemcheckbox", { name: "Starred" });
    expect(starred).toHaveAttribute("aria-checked", "false");
    await userEvent.click(starred);
    expect(screen.getByRole("menuitemcheckbox", { name: "Starred" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("opens a submenu with the keyboard", async () => {
    render(<Fixture />);
    fireEvent.contextMenu(screen.getByTestId("region"));
    await screen.findByRole("menu");
    const trigger = screen.getByRole("menuitem", { name: "Move to" });
    trigger.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(await screen.findByRole("menuitem", { name: "Archive" })).toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    render(<Fixture />);
    fireEvent.contextMenu(screen.getByTestId("region"));
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("renders the popup inside the container element", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="region">Area</ContextMenuTrigger>
        <ContextMenuContent container={container} aria-label="Area actions">
          <ContextMenuItem>Inspect</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByTestId("region"));
    expect(container).toContainElement(await screen.findByRole("menu"));
    container.remove();
  });
});

describe("ContextMenu examples", () => {
  it.each(EXAMPLES)("example %s passes axe with its menu open", async (_name, Example) => {
    const user = userEvent.setup();
    render(<Example />);
    await user.pointer({ keys: "[MouseRight]", target: screen.getByText(/^Right-click/) });
    await screen.findByRole("menu", {}, { timeout: OPEN_TIMEOUT_MS });
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
