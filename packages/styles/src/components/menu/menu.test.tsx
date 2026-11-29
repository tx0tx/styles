import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuShortcut,
  MenuSubmenu,
  MenuSubmenuTrigger,
  MenuTrigger,
} from "./menu.tsx";

function Fixture({ onRename = () => {} }: { onRename?: () => void }) {
  return (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuContent>
        <MenuItem onClick={onRename}>
          Rename
          <MenuShortcut>F2</MenuShortcut>
        </MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuItem tone="danger">Delete</MenuItem>
      </MenuContent>
    </Menu>
  );
}

describe("Menu", () => {
  it("opens a menu named by its trigger when the trigger is clicked", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(await screen.findByRole("menu", { name: "Actions" })).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(3);
  });

  it("opens when Enter is pressed on the focused trigger", async () => {
    render(<Fixture />);
    screen.getByRole("button", { name: "Actions" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });

  it("focuses the first item on keyboard open, then follows the arrow keys", async () => {
    render(<Fixture />);
    screen.getByRole("button", { name: "Actions" }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Rename/ })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Rename/ })).toHaveFocus());
  });

  it("runs the handler and closes when an item is selected", async () => {
    const onRename = vi.fn();
    render(<Fixture onRename={onRename} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: /Rename/ }));
    expect(onRename).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("runs the handler when Enter is pressed on a highlighted item", async () => {
    const onRename = vi.fn();
    render(<Fixture onRename={onRename} />);
    screen.getByRole("button", { name: "Actions" }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Rename/ })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    expect(onRename).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    await userEvent.click(trigger);
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("marks danger items with the danger tone", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(await screen.findByRole("menuitem", { name: "Delete" })).toHaveAttribute(
      "data-tone",
      "danger",
    );
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveAttribute(
      "data-tone",
      "default",
    );
  });

  it("shows the shortcut hint inside its item", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    const item = await screen.findByRole("menuitem", { name: /Rename/ });
    expect(item.querySelector("kbd")).toHaveTextContent("F2");
  });

  it("does not run the handler of a disabled item", async () => {
    const onClick = vi.fn();
    render(
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem disabled onClick={onClick}>
            Archive
          </MenuItem>
        </MenuContent>
      </Menu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Archive" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders a link item as an anchor, or as the element given to render", async () => {
    render(
      <Menu>
        <MenuTrigger>Account</MenuTrigger>
        <MenuContent>
          <MenuLinkItem href="/billing">Billing</MenuLinkItem>
          <MenuLinkItem href="/docs" render={<a href="/docs" data-custom="yes" />}>
            Docs
          </MenuLinkItem>
        </MenuContent>
      </Menu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Account" }));
    expect(await screen.findByRole("menuitem", { name: "Billing" })).toHaveAttribute(
      "href",
      "/billing",
    );
    expect(screen.getByRole("menuitem", { name: "Docs" })).toHaveAttribute("data-custom", "yes");
  });

  it("toggles a checkbox item and keeps the menu open", async () => {
    const onCheckedChange = vi.fn();
    function Checkbox() {
      const [checked, setChecked] = useState(false);
      return (
        <Menu>
          <MenuTrigger>View</MenuTrigger>
          <MenuContent>
            <MenuCheckboxItem
              checked={checked}
              onCheckedChange={(next) => {
                onCheckedChange(next);
                setChecked(next);
              }}
            >
              Show gridlines
            </MenuCheckboxItem>
          </MenuContent>
        </Menu>
      );
    }
    render(<Checkbox />);
    await userEvent.click(screen.getByRole("button", { name: "View" }));
    const item = await screen.findByRole("menuitemcheckbox", { name: "Show gridlines" });
    expect(item).toHaveAttribute("aria-checked", "false");
    await userEvent.click(item);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("menuitemcheckbox", { name: "Show gridlines" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("selects one radio item at a time", async () => {
    const onValueChange = vi.fn();
    render(
      <Menu>
        <MenuTrigger>Density</MenuTrigger>
        <MenuContent>
          <MenuRadioGroup defaultValue="compact" onValueChange={onValueChange}>
            <MenuGroupLabel>Row density</MenuGroupLabel>
            <MenuRadioItem value="compact">Compact</MenuRadioItem>
            <MenuRadioItem value="spacious">Spacious</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Density" }));
    expect(await screen.findByRole("group", { name: "Row density" })).toBeInTheDocument();
    expect(screen.getByRole("menuitemradio", { name: "Compact" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Spacious" }));
    expect(onValueChange).toHaveBeenCalledWith("spacious");
    expect(screen.getByRole("menuitemradio", { name: "Spacious" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("menuitemradio", { name: "Compact" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("opens a submenu with ArrowRight", async () => {
    render(
      <Menu>
        <MenuTrigger>Share</MenuTrigger>
        <MenuContent>
          <MenuSubmenu>
            <MenuSubmenuTrigger>Send to</MenuSubmenuTrigger>
            <MenuContent>
              <MenuItem>Email</MenuItem>
            </MenuContent>
          </MenuSubmenu>
        </MenuContent>
      </Menu>,
    );
    screen.getByRole("button", { name: "Share" }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu", { name: "Share" });
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Send to" })).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}");
    expect(await screen.findByRole("menuitem", { name: "Email" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Send to" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("renders the popup inside the container element", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    render(
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent container={container}>
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    const menu = await screen.findByRole("menu");
    expect(container).toContainElement(menu);
    container.remove();
  });
});
