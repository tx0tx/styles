import { Button } from "../button/button.tsx";
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarItem,
  NavbarMenuToggle,
  NavbarNav,
  type NavbarProps,
} from "./navbar.tsx";

export function Playground(props: NavbarProps) {
  return (
    <Navbar {...props}>
      <NavbarBrand href="/">Acme Analytics</NavbarBrand>
      <NavbarNav>
        <NavbarItem href="/dashboard" current>
          Dashboard
        </NavbarItem>
        <NavbarItem href="/reports">Reports</NavbarItem>
        <NavbarItem href="/pricing">Pricing</NavbarItem>
        <NavbarItem href="/docs">Docs</NavbarItem>
      </NavbarNav>
      <NavbarActions>
        <Button size="sm" variant="outline" tone="neutral">
          Sign in
        </Button>
        <Button size="sm">Start free trial</Button>
      </NavbarActions>
      <NavbarMenuToggle />
    </Navbar>
  );
}
