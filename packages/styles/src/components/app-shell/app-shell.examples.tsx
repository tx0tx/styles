import { CalendarIcon, FileIcon, InboxIcon, SearchIcon } from "lucide-react";
import { useState } from "react";
import { useMediaQuery } from "../../hooks/use-media-query.ts";
import { Button } from "../button/button.tsx";
import { Footer, FooterBottom } from "../footer/footer.tsx";
import { Heading } from "../heading/heading.tsx";
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarItem,
  NavbarMenuToggle,
  NavbarNav,
} from "../navbar/navbar.tsx";
import { Sidebar, SidebarItem, SidebarSection } from "../sidebar/sidebar.tsx";
import { TableOfContents } from "../table-of-contents/table-of-contents.tsx";
import {
  AppShell,
  AppShellAside,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
} from "./app-shell.tsx";

export function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobile = useMediaQuery("(width < 48rem)");
  return (
    <AppShell>
      <AppShellHeader>
        <Navbar>
          {mobile ? (
            <Button variant="ghost" tone="neutral" size="sm" onClick={() => setSidebarOpen(true)}>
              Sections
            </Button>
          ) : null}
          <NavbarBrand href="/">Acme</NavbarBrand>
          <NavbarNav>
            <NavbarItem href="/docs">Docs</NavbarItem>
            <NavbarItem href="/support">Support</NavbarItem>
          </NavbarNav>
          <NavbarActions>
            <Button size="sm">New report</Button>
          </NavbarActions>
          <NavbarMenuToggle />
        </Navbar>
      </AppShellHeader>
      <AppShellSidebar>
        <Sidebar mobileOpen={sidebarOpen} onMobileOpenChange={setSidebarOpen}>
          <SidebarSection title="Workspace">
            <SidebarItem href="/inbox" icon={<InboxIcon size="1em" aria-hidden />} current>
              Inbox
            </SidebarItem>
            <SidebarItem href="/calendar" icon={<CalendarIcon size="1em" aria-hidden />}>
              Calendar
            </SidebarItem>
            <SidebarItem href="/search" icon={<SearchIcon size="1em" aria-hidden />}>
              Search
            </SidebarItem>
          </SidebarSection>
        </Sidebar>
      </AppShellSidebar>
      <AppShellMain>
        <Heading level={1} size="2xl">
          Inbox
        </Heading>
        <p>Twelve conversations are waiting for a reply.</p>
      </AppShellMain>
      <AppShellFooter>
        <Footer>
          <FooterBottom>
            <span>© 2026 Acme Analytics, Inc.</span>
          </FooterBottom>
        </Footer>
      </AppShellFooter>
    </AppShell>
  );
}

export function WithAside() {
  return (
    <AppShell mainId="docs-content" skipLinkLabel="Skip to the article">
      <AppShellHeader sticky={false}>
        <Navbar>
          <NavbarBrand href="/">Acme Docs</NavbarBrand>
        </Navbar>
      </AppShellHeader>
      <AppShellMain id="docs-content">
        <Heading level={1} size="2xl">
          Authentication
        </Heading>
        <Heading level={2} size="xl" id="shell-tokens">
          Access tokens
        </Heading>
        <p>Tokens expire after one hour.</p>
        <Heading level={2} size="xl" id="shell-refresh">
          Refreshing
        </Heading>
        <p>Send the refresh token to renew access.</p>
      </AppShellMain>
      <AppShellAside aria-label="Article outline">
        <TableOfContents
          items={[
            { id: "shell-tokens", label: "Access tokens", level: 2 },
            { id: "shell-refresh", label: "Refreshing", level: 2 },
          ]}
        />
      </AppShellAside>
    </AppShell>
  );
}

export function SidebarOnly() {
  return (
    <AppShell skipLink={false}>
      <AppShellSidebar>
        <Sidebar aria-label="Files">
          <SidebarSection title="Files">
            <SidebarItem href="/files/reports" icon={<FileIcon size="1em" aria-hidden />}>
              Reports
            </SidebarItem>
          </SidebarSection>
        </Sidebar>
      </AppShellSidebar>
      <AppShellMain>
        <Heading level={1} size="2xl">
          Reports
        </Heading>
      </AppShellMain>
    </AppShell>
  );
}
