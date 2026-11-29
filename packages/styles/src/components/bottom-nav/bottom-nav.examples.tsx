import { BellIcon, CalendarIcon, InboxIcon, SearchIcon } from "../../internal/icons.tsx";
import { BottomNav, BottomNavItem } from "./bottom-nav.tsx";

export function Basic() {
  return (
    <BottomNav aria-label="Primary">
      <BottomNavItem href="/inbox" icon={<InboxIcon />} current>
        Inbox
      </BottomNavItem>
      <BottomNavItem href="/calendar" icon={<CalendarIcon />}>
        Calendar
      </BottomNavItem>
      <BottomNavItem href="/search" icon={<SearchIcon />}>
        Search
      </BottomNavItem>
      <BottomNavItem href="/alerts" icon={<BellIcon />}>
        Alerts
      </BottomNavItem>
    </BottomNav>
  );
}

export function HiddenOnWideScreens() {
  return (
    <BottomNav aria-label="Sections" showBelow="md">
      <BottomNavItem href="/home" icon={<InboxIcon />}>
        Home
      </BottomNavItem>
      <BottomNavItem href="/explore" icon={<SearchIcon />} current>
        Explore
      </BottomNavItem>
      <BottomNavItem href="/profile" icon={<BellIcon />}>
        Activity
      </BottomNavItem>
    </BottomNav>
  );
}
