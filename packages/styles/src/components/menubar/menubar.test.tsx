import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MenuItem } from "../menu/menu.tsx";
import { Menubar, MenubarContent, MenubarMenu, MenubarTrigger } from "./menubar.tsx";

function Fixture({ onNew = () => {} }: { onNew?: () => void }) {
  return (
    <Menubar aria-label="Editor">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenuItem onClick={onNew}>New document</MenuItem>
          <MenuItem>Open</MenuItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenuItem>Undo</MenuItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Help</MenubarTrigger>
        <MenubarContent>
          <MenuItem>Release notes</MenuItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

describe("Menubar", () => {
  it("exposes a named menubar of menu triggers", () => {
    render(<Fixture />);
    expect(screen.getByRole("menubar", { name: "Editor" })).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "File",
      "Edit",
      "Help",
    ]);
  });

  it("opens a menu when its trigger is clicked", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("menuitem", { name: "File" }));
    expect(await screen.findByRole("menu", { name: "File" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "New document" })).toBeInTheDocument();
  });

  it("moves between triggers with ArrowRight and ArrowLeft", async () => {
    render(<Fixture />);
    screen.getByRole("menuitem", { name: "File" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Help" })).toHaveFocus());
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
  });

  it("switches to the neighbouring menu with ArrowRight while one is open", async () => {
    render(<Fixture />);
    screen.getByRole("menuitem", { name: "File" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("menu", { name: "File" });
    await userEvent.keyboard("{ArrowRight}");
    expect(await screen.findByRole("menu", { name: "Edit" })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("menu", { name: "File" })).not.toBeInTheDocument(),
    );
  });

  it("runs an item's handler and closes the menu", async () => {
    const onNew = vi.fn();
    render(<Fixture onNew={onNew} />);
    await userEvent.click(screen.getByRole("menuitem", { name: "File" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "New document" }));
    expect(onNew).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });
});
