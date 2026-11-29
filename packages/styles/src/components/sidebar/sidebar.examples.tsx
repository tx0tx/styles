import { useState } from "react";
import { BellIcon, CalendarIcon, FileIcon, InboxIcon, SearchIcon } from "../../internal/icons.tsx";
import { Badge } from "../badge/badge.tsx";
import { Button } from "../button/button.tsx";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarSection,
  SidebarToggle,
} from "./sidebar.tsx";

export function Basic() {
  return (
    <div style={{ blockSize: "28rem" }}>
      <Sidebar aria-label="Workspace">
        <SidebarHeader>
          <strong>Acme</strong>
          <SidebarToggle />
        </SidebarHeader>
        <SidebarSection>
          <SidebarItem
            href="/inbox"
            icon={<InboxIcon />}
            badge={<Badge size="sm">12</Badge>}
            current
          >
            Inbox
          </SidebarItem>
          <SidebarItem href="/calendar" icon={<CalendarIcon />}>
            Calendar
          </SidebarItem>
          <SidebarItem href="/search" icon={<SearchIcon />}>
            Search
          </SidebarItem>
        </SidebarSection>
        <SidebarFooter>
          <SidebarSection>
            <SidebarItem href="/notifications" icon={<BellIcon />}>
              Notifications
            </SidebarItem>
          </SidebarSection>
        </SidebarFooter>
      </Sidebar>
    </div>
  );
}

export function NestedAndCollapsibleGroups() {
  return (
    <div style={{ blockSize: "30rem" }}>
      <Sidebar aria-label="Documentation">
        <SidebarSection title="Guides" collapsible>
          <SidebarItem href="/start" icon={<FileIcon />}>
            Getting started
          </SidebarItem>
          <SidebarItem
            icon={<FileIcon />}
            defaultOpen
            items={
              <>
                <SidebarItem href="/api/auth" current>
                  Authentication
                </SidebarItem>
                <SidebarItem href="/api/errors">Errors</SidebarItem>
              </>
            }
          >
            API reference
          </SidebarItem>
        </SidebarSection>
        <SidebarSection title="Community" collapsible defaultOpen={false}>
          <SidebarItem href="/forum" icon={<InboxIcon />}>
            Forum
          </SidebarItem>
        </SidebarSection>
      </Sidebar>
    </div>
  );
}

export function ControlledCollapsed() {
  const [collapsed, setCollapsed] = useState(true);
  return (
    <div style={{ display: "flex", gap: "1rem", blockSize: "20rem" }}>
      <Sidebar aria-label="Projects" collapsed={collapsed} onCollapsedChange={setCollapsed}>
        <SidebarHeader>
          <SidebarToggle />
        </SidebarHeader>
        <SidebarSection title="Projects">
          <SidebarItem href="/projects/atlas" icon={<FileIcon />} current>
            Atlas
          </SidebarItem>
          <SidebarItem href="/projects/beacon" icon={<FileIcon />}>
            Beacon
          </SidebarItem>
        </SidebarSection>
      </Sidebar>
      <Button variant="outline" onClick={() => setCollapsed((value) => !value)}>
        {collapsed ? "Expand" : "Collapse"} from outside
      </Button>
    </div>
  );
}
