import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Navbar, NavbarItem, NavbarMenuToggle, NavbarNav, type NavbarProps } from "./navbar.tsx";

function Fixture(props: NavbarProps) {
  return (
    <Navbar {...props}>
      <NavbarNav aria-label="Main" closeLabel="Dismiss">
        <NavbarItem href="/reports" current>
          Reports
        </NavbarItem>
        <NavbarItem href="/pricing" onClick={(event) => event.preventDefault()}>
          Pricing
        </NavbarItem>
      </NavbarNav>
      <NavbarMenuToggle label="Open menu" />
    </Navbar>
  );
}

describe("Navbar", () => {
  it("opens the links in a dialog when the menu toggle is pressed", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const dialog = await screen.findByRole("dialog", { name: "Menu" });
    expect(within(dialog).getByRole("link", { name: "Pricing" })).toHaveAttribute(
      "href",
      "/pricing",
    );
  });

  it("closes the menu after a link inside it is chosen", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const dialog = await screen.findByRole("dialog", { name: "Menu" });
    await userEvent.click(within(dialog).getByRole("link", { name: "Pricing" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closes the menu with the translated close button", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    await userEvent.click(await screen.findByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("reports the toggle through onMenuOpenChange and stays closed while controlled", async () => {
    const onMenuOpenChange = vi.fn();
    render(<Fixture menuOpen={false} onMenuOpenChange={onMenuOpenChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(onMenuOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens by default when defaultMenuOpen is set", async () => {
    render(<Fixture defaultMenuOpen />);
    expect(await screen.findByRole("dialog", { name: "Menu" })).toBeInTheDocument();
  });

  it("marks only the current item with aria-current=page and names the landmark", () => {
    render(<Fixture />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Reports" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Pricing" })).not.toHaveAttribute("aria-current");
  });

  it("lets a router link replace the anchor through render", () => {
    render(
      <Navbar>
        <NavbarNav>
          <NavbarItem render={<a data-router="true" href="/docs" />}>Docs</NavbarItem>
        </NavbarNav>
      </Navbar>,
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("data-router", "true");
  });
});
