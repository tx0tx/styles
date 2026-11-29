import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuFeatured,
  NavigationMenuGrid,
  NavigationMenuGroup,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./navigation-menu.tsx";

function Fixture({ onValueChange }: { onValueChange?: (value: string | null) => void }) {
  return (
    <NavigationMenu aria-label="Main" {...(onValueChange ? { onValueChange } : {})}>
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuGrid>
              <NavigationMenuGroup heading="Platform">
                <NavigationMenuLink href="/analytics" description="Dashboards">
                  Analytics
                </NavigationMenuLink>
              </NavigationMenuGroup>
            </NavigationMenuGrid>
            <NavigationMenuFeatured href="/story" description="A customer story.">
              Featured story
            </NavigationMenuFeatured>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/docs">Documentation</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink variant="bar" href="/pricing" active>
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

describe("NavigationMenu", () => {
  it("is a named navigation landmark with collapsed triggers", () => {
    render(<Fixture />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Products" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("link", { name: /Analytics/ })).not.toBeInTheDocument();
  });

  it("opens the content and exposes its links when a trigger is clicked", async () => {
    const onValueChange = vi.fn();
    render(<Fixture onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Products" }));
    const link = await screen.findByRole("link", { name: /Analytics/ });
    expect(link).toHaveAttribute("href", "/analytics");
    expect(link).toHaveTextContent("Dashboards");
    expect(screen.getByRole("button", { name: "Products" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(onValueChange).toHaveBeenLastCalledWith("products");
  });

  it("names a link group by its heading and shows the featured card as a link", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Products" }));
    expect(await screen.findByRole("group", { name: "Platform" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Featured story/ })).toHaveAttribute("href", "/story");
  });

  it("opens with the keyboard and moves focus into the links with Tab", async () => {
    render(<Fixture />);
    screen.getByRole("button", { name: "Products" }).focus();
    await userEvent.keyboard("{Enter}");
    const link = await screen.findByRole("link", { name: /Analytics/ });
    await userEvent.tab();
    await waitFor(() => expect(link).toHaveFocus());
  });

  it("closes on Escape", async () => {
    render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Products" });
    await userEvent.click(trigger);
    await screen.findByRole("link", { name: /Analytics/ });
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: /Analytics/ })).not.toBeInTheDocument(),
    );
  });

  it("marks the active bar link as the current page", () => {
    render(<Fixture />);
    expect(screen.getByRole("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page");
  });

  it("renders the panel inside the container element", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    render(
      <NavigationMenu aria-label="Docs" container={container}>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="/guides/start">Start here</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Guides" }));
    expect(container).toContainElement(await screen.findByRole("link", { name: "Start here" }));
    container.remove();
  });
});
