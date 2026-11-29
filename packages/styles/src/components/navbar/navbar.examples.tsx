import { useState } from "react";
import { Button } from "../button/button.tsx";
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarItem,
  NavbarMenuToggle,
  NavbarNav,
} from "./navbar.tsx";

export function Basic() {
  return (
    <Navbar>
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

export function Sticky() {
  return (
    <Navbar sticky collapseBelow="lg">
      <NavbarBrand href="/">Northwind</NavbarBrand>
      <NavbarNav aria-label="Primary">
        <NavbarItem href="/accounts" current>
          Accounts
        </NavbarItem>
        <NavbarItem href="/transfers">Transfers</NavbarItem>
        <NavbarItem href="/cards">Cards</NavbarItem>
      </NavbarNav>
      <NavbarMenuToggle />
    </Navbar>
  );
}

export function TranslatedMobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <Navbar menuOpen={open} onMenuOpenChange={setOpen}>
      <NavbarBrand href="/">Boutique Lumière</NavbarBrand>
      <NavbarNav aria-label="Principal" menuTitle="Navigation" closeLabel="Fermer">
        <NavbarItem href="/collection">Collection</NavbarItem>
        <NavbarItem href="/atelier" current>
          Atelier
        </NavbarItem>
        <NavbarItem href="/contact">Contact</NavbarItem>
      </NavbarNav>
      <NavbarMenuToggle label="Ouvrir le menu" />
    </Navbar>
  );
}
