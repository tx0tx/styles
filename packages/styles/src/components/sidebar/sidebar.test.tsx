import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Sidebar,
  SidebarHeader,
  SidebarItem,
  type SidebarProps,
  SidebarSection,
  SidebarToggle,
} from "./sidebar.tsx";

function Fixture(props: SidebarProps) {
  return (
    <Sidebar aria-label="Workspace" {...props}>
      <SidebarHeader>
        <SidebarToggle />
      </SidebarHeader>
      <SidebarSection title="Main" collapsible>
        <SidebarItem href="/inbox" icon={<svg aria-hidden="true" />} current>
          Inbox
        </SidebarItem>
        <SidebarItem
          icon={<svg aria-hidden="true" />}
          items={
            <>
              <SidebarItem href="/api/auth">Authentication</SidebarItem>
              <SidebarItem href="/api/errors">Errors</SidebarItem>
            </>
          }
        >
          API
        </SidebarItem>
      </SidebarSection>
    </Sidebar>
  );
}

function stubSmallScreen() {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) =>
      ({
        matches: true,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
}

describe("Sidebar collapse", () => {
  it("collapses and expands from the toggle when uncontrolled", async () => {
    render(<Fixture />);
    const nav = screen.getByRole("navigation", { name: "Workspace" });
    expect(nav).not.toHaveAttribute("data-collapsed");
    await userEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(nav).toHaveAttribute("data-collapsed");
    const expand = screen.getByRole("button", { name: "Expand sidebar" });
    expect(expand).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(expand);
    expect(nav).not.toHaveAttribute("data-collapsed");
  });

  it("starts collapsed with defaultCollapsed", () => {
    render(<Fixture defaultCollapsed />);
    expect(screen.getByRole("navigation", { name: "Workspace" })).toHaveAttribute("data-collapsed");
  });

  it("reports the change and stays expanded while controlled", async () => {
    const onCollapsedChange = vi.fn();
    render(<Fixture collapsed={false} onCollapsedChange={onCollapsedChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("navigation", { name: "Workspace" })).not.toHaveAttribute(
      "data-collapsed",
    );
  });

  it("keeps each link's accessible name while collapsed", () => {
    render(<Fixture collapsed />);
    expect(screen.getByRole("link", { name: "Inbox" })).toBeInTheDocument();
  });

  it("shows the label in a tooltip when a collapsed item receives keyboard focus", async () => {
    render(
      <Sidebar collapsed>
        <SidebarSection>
          <SidebarItem href="/inbox">Inbox</SidebarItem>
        </SidebarSection>
      </Sidebar>,
    );
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Inbox" })).toHaveFocus();
    // The label is in the link, visually hidden, and again in the tooltip bubble.
    await waitFor(() => expect(screen.getAllByText("Inbox")).toHaveLength(2));
  });

  it("marks the current item with aria-current=page", () => {
    render(<Fixture />);
    expect(screen.getByRole("link", { name: "Inbox" })).toHaveAttribute("aria-current", "page");
  });
});

describe("Sidebar groups", () => {
  it("folds a collapsible section from its title", async () => {
    render(<Fixture />);
    const title = screen.getByRole("button", { name: "Main" });
    expect(title).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(title);
    expect(title).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Inbox" })).not.toBeInTheDocument();
  });

  it("keeps a collapsible section open while the sidebar is collapsed", () => {
    render(<Fixture collapsed />);
    expect(screen.getByRole("link", { name: "Inbox" })).toBeInTheDocument();
  });

  it("opens and closes nested items from the parent row", async () => {
    render(<Fixture />);
    const parent = screen.getByRole("button", { name: "API" });
    expect(parent).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Errors" })).not.toBeInTheDocument();
    await userEvent.click(parent);
    expect(parent).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Errors" })).toHaveAttribute("href", "/api/errors");
    await userEvent.click(parent);
    expect(parent).toHaveAttribute("aria-expanded", "false");
  });

  it("widens a collapsed sidebar and opens nested items when the parent row is chosen", async () => {
    render(<Fixture defaultCollapsed />);
    await userEvent.click(screen.getByRole("button", { name: "API" }));
    expect(screen.getByRole("navigation", { name: "Workspace" })).not.toHaveAttribute(
      "data-collapsed",
    );
    expect(await screen.findByRole("link", { name: "Authentication" })).toBeInTheDocument();
  });
});

describe("Sidebar on small screens", () => {
  it("renders inside a dialog titled by mobileTitle when mobileOpen is set", async () => {
    stubSmallScreen();
    render(<Fixture mobileOpen mobileTitle="Menu" />);
    const dialog = await screen.findByRole("dialog", { name: "Menu" });
    expect(within(dialog).getByRole("navigation", { name: "Workspace" })).toBeInTheDocument();
  });

  it("stays closed until opened", () => {
    stubSmallScreen();
    render(<Fixture />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes after a link inside it is chosen", async () => {
    stubSmallScreen();
    const onMobileOpenChange = vi.fn();
    render(
      <Sidebar mobileOpen onMobileOpenChange={onMobileOpenChange}>
        <SidebarSection>
          <SidebarItem href="/inbox" onClick={(event) => event.preventDefault()}>
            Inbox
          </SidebarItem>
        </SidebarSection>
      </Sidebar>,
    );
    await userEvent.click(await screen.findByRole("link", { name: "Inbox" }));
    expect(onMobileOpenChange).toHaveBeenCalledWith(false);
  });

  it("ignores the collapsed state inside the drawer", async () => {
    stubSmallScreen();
    render(<Fixture collapsed mobileOpen />);
    expect(await screen.findByRole("navigation", { name: "Workspace" })).not.toHaveAttribute(
      "data-collapsed",
    );
  });
});
