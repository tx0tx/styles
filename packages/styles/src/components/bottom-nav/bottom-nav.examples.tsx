import { BellIcon, CalendarIcon, InboxIcon, SearchIcon } from "lucide-react";
import { BottomNav, BottomNavItem } from "./bottom-nav.tsx";

export function Basic() {
  return (
    <BottomNav aria-label="Primary">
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

export function HiddenOnWideScreens() {
  return (
    <BottomNav aria-label="Sections" showBelow="md">
      <BottomNavItem href="/home" icon={<InboxIcon size="1em" aria-hidden />}>
        Home
      </BottomNavItem>
      <BottomNavItem href="/explore" icon={<SearchIcon size="1em" aria-hidden />} current>
        Explore
      </BottomNavItem>
      <BottomNavItem href="/profile" icon={<BellIcon size="1em" aria-hidden />}>
        Activity
      </BottomNavItem>
    </BottomNav>
  );
}
