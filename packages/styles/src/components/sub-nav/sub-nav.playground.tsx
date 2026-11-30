import { SubNav, SubNavItem, type SubNavProps } from "./sub-nav.tsx";

export function Playground(props: SubNavProps) {
  return (
    <SubNav {...props}>
      <SubNavItem href="/projects/atlas" current>
        Overview
      </SubNavItem>
      <SubNavItem href="/projects/atlas/members">Members</SubNavItem>
      <SubNavItem href="/projects/atlas/billing">Billing</SubNavItem>
      <SubNavItem href="/projects/atlas/settings">Settings</SubNavItem>
    </SubNav>
  );
}
