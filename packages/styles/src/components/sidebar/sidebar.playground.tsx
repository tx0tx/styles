import { BellIcon, CalendarIcon, InboxIcon, SearchIcon } from "lucide-react";
import { Badge } from "../badge/badge.tsx";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  type SidebarProps,
  SidebarSection,
  SidebarToggle,
} from "./sidebar.tsx";

export function Playground(props: SidebarProps) {
  return (
    <div style={{ blockSize: "28rem" }}>
      <Sidebar {...props}>
        <SidebarHeader>
          <strong>Acme</strong>
          <SidebarToggle />
        </SidebarHeader>
        <SidebarSection>
          <SidebarItem
            href="/inbox"
            icon={<InboxIcon size="1em" aria-hidden />}
            badge={<Badge size="sm">12</Badge>}
            current
          >
            Inbox
          </SidebarItem>
          <SidebarItem href="/calendar" icon={<CalendarIcon size="1em" aria-hidden />}>
            Calendar
          </SidebarItem>
          <SidebarItem href="/search" icon={<SearchIcon size="1em" aria-hidden />}>
            Search
          </SidebarItem>
        </SidebarSection>
        <SidebarFooter>
          <SidebarSection>
            <SidebarItem href="/notifications" icon={<BellIcon size="1em" aria-hidden />}>
              Notifications
            </SidebarItem>
          </SidebarSection>
        </SidebarFooter>
      </Sidebar>
    </div>
  );
}
