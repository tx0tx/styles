import { BellIcon, CalendarIcon, InboxIcon, SearchIcon } from "lucide-react";
import { BottomNav, BottomNavItem, type BottomNavProps } from "./bottom-nav.tsx";

export function Playground(props: BottomNavProps) {
  return (
    <BottomNav {...props}>
      <BottomNavItem href="/inbox" icon={<InboxIcon size="1em" aria-hidden />} current>
        Inbox
      </BottomNavItem>
      <BottomNavItem href="/calendar" icon={<CalendarIcon size="1em" aria-hidden />}>
        Calendar
      </BottomNavItem>
      <BottomNavItem href="/search" icon={<SearchIcon size="1em" aria-hidden />}>
        Search
      </BottomNavItem>
      <BottomNavItem href="/alerts" icon={<BellIcon size="1em" aria-hidden />}>
        Alerts
      </BottomNavItem>
    </BottomNav>
  );
}
