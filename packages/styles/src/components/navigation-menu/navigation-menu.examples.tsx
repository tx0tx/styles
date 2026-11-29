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

const visualStyle = {
  display: "block",
  height: "4rem",
  background: "linear-gradient(135deg, var(--jp-color-accent), var(--jp-color-accent-hover))",
};

export function ProductMenu() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuGrid columns={2}>
              <NavigationMenuLink href="/products/analytics" description="Dashboards and reports">
                Analytics
              </NavigationMenuLink>
              <NavigationMenuLink href="/products/automation" description="Workflows without code">
                Automation
              </NavigationMenuLink>
              <NavigationMenuLink href="/products/connect" description="Sync with your tools">
                Connect
              </NavigationMenuLink>
              <NavigationMenuLink href="/products/security" description="Audit logs and SSO">
                Security
              </NavigationMenuLink>
            </NavigationMenuGrid>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuGrid columns={1}>
              <NavigationMenuLink href="/docs" description="Guides and API reference">
                Documentation
              </NavigationMenuLink>
              <NavigationMenuLink href="/changelog" description="What shipped this month">
                Changelog
              </NavigationMenuLink>
              <NavigationMenuLink href="/status" description="Uptime and incidents">
                Status
              </NavigationMenuLink>
            </NavigationMenuGrid>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink variant="bar" href="/pricing">
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export function GroupedWithFeatured() {
  return (
    <NavigationMenu aria-label="Solutions">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Solutions</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuGrid columns={2}>
              <NavigationMenuGroup heading="By team">
                <NavigationMenuLink href="/solutions/engineering">Engineering</NavigationMenuLink>
                <NavigationMenuLink href="/solutions/support">Support</NavigationMenuLink>
                <NavigationMenuLink href="/solutions/finance">Finance</NavigationMenuLink>
              </NavigationMenuGroup>
              <NavigationMenuGroup heading="By size">
                <NavigationMenuLink href="/solutions/startups">Startups</NavigationMenuLink>
                <NavigationMenuLink href="/solutions/enterprise">Enterprise</NavigationMenuLink>
              </NavigationMenuGroup>
            </NavigationMenuGrid>
            <NavigationMenuFeatured
              href="/customers/northwind"
              description="How Northwind cut onboarding from weeks to days."
              visual={<span aria-hidden="true" style={visualStyle} />}
            >
              Customer story
            </NavigationMenuFeatured>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink variant="bar" href="/about" active>
            About
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export function ThreeColumns() {
  return (
    <NavigationMenu aria-label="Learn">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Learn</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuGrid columns={3}>
              <NavigationMenuGroup heading="Start">
                <NavigationMenuLink href="/learn/quickstart">Quickstart</NavigationMenuLink>
                <NavigationMenuLink href="/learn/concepts">Core concepts</NavigationMenuLink>
              </NavigationMenuGroup>
              <NavigationMenuGroup heading="Build">
                <NavigationMenuLink href="/learn/guides">Guides</NavigationMenuLink>
                <NavigationMenuLink href="/learn/recipes">Recipes</NavigationMenuLink>
              </NavigationMenuGroup>
              <NavigationMenuGroup heading="Community">
                <NavigationMenuLink href="/learn/forum">Forum</NavigationMenuLink>
                <NavigationMenuLink href="/learn/events">Events</NavigationMenuLink>
              </NavigationMenuGroup>
            </NavigationMenuGrid>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
