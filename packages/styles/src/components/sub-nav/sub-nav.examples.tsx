import { SubNav, SubNavItem } from "./sub-nav.tsx";

export function Underline() {
  return (
    <SubNav aria-label="Project sections">
      <SubNavItem href="/projects/atlas" current>
        Overview
      </SubNavItem>
      <SubNavItem href="/projects/atlas/members">Members</SubNavItem>
      <SubNavItem href="/projects/atlas/billing">Billing</SubNavItem>
      <SubNavItem href="/projects/atlas/settings">Settings</SubNavItem>
    </SubNav>
  );
}

export function Pill() {
  return (
    <SubNav aria-label="Account" variant="pill">
      <SubNavItem href="/account/profile">Profile</SubNavItem>
      <SubNavItem href="/account/security" current>
        Security
      </SubNavItem>
      <SubNavItem href="/account/notifications">Notifications</SubNavItem>
    </SubNav>
  );
}

export function Overflowing() {
  const sections = [
    "Overview",
    "Deployments",
    "Environment variables",
    "Domains",
    "Integrations",
    "Usage",
    "Audit log",
    "Settings",
  ];
  return (
    <div style={{ maxWidth: "24rem" }}>
      <SubNav aria-label="Workspace sections">
        {sections.map((section) => (
          <SubNavItem
            key={section}
            href={`/workspace/${section.toLowerCase().replaceAll(" ", "-")}`}
            current={section === "Domains"}
          >
            {section}
          </SubNavItem>
        ))}
      </SubNav>
    </div>
  );
}
