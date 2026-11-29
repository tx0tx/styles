---
id: T-0222
title: Frame frank's dashboard with the library's AppShell, Sidebar and theme toggle
kind: feature
state: cancelled
size: S
project: styles
repos: [frank]
groups: []
part_of: E-001
decomposed_from: T-0005
implements: []
depends_on: [T-0221]
awaits: []
lanes: []
touches: [dashboard/components/AppFrame.tsx, dashboard/components/Sidebar.tsx, dashboard/app/layout.tsx, dashboard/app/layout.module.css]
reuses: []
profile: ""
relates_to: []
derived_from: "T-0005: a themed page; frank dashboard/components/Sidebar.tsx and app/layout.tsx"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A frank user navigates the dashboard from the library's sidebar and switches between light, dark and auto with the library's theme toggle.

## Out of scope
- Page bodies: T-0223 (health), T-0224 (memory), T-0225 (placeholders).
- Icons in the sidebar: the library does not export its internal icons and frank has no icon set; the
  sidebar is not collapsible, so labels suffice.
- A collapsible desktop sidebar (`SidebarToggle`): not needed for five items.

## Acceptance criteria
- AC1. Given `make build-ts`, when `dashboard/.next/server/app/index.html` is read, then it contains
  `class="jp-app-shell"`, a `<nav` with `aria-label="Dashboard"` and class `jp-sidebar`, links to
  `/`, `/conversations`, `/memory`, `/plugins` and `/trading` with the labels Dashboard,
  Conversations, Memory, Plugins and Trading, and exactly one `<main`.
- AC2. Given the built `memory.html`, when read, then the Memory link has `aria-current="page"` and no
  other sidebar link has it. Positive control: in `index.html` the Dashboard link has it.
- AC3. Given the dev server at desktop width, when the user activates the theme toggle and picks Dark,
  then `document.documentElement.dataset.theme` is `"dark"`, the whole page (header, sidebar, main)
  switches to the dark scheme, and after a reload it is still dark.
- AC4. Given a viewport narrower than 48rem (768 px), when the page loads, then the sidebar is hidden,
  a "Menu" button is in the header, activating it opens the navigation drawer titled "Navigation",
  and choosing a link navigates and closes the drawer.
- AC5. Given the frank source, when `grep -rnE 'className="[^"]*(neutral|dark:|flex|px-|py-|text-)' dashboard/app/layout.tsx dashboard/components`
  runs, then it prints nothing, and `dashboard/components/Sidebar.tsx` no longer exists.
  Positive control: the same grep on the parent commit prints the old Sidebar's classes.

## Cases not decided here
None: the route-to-current mapping keeps the existing rule (`/` matches only `/`; other items match
by prefix), exercised by AC2 for one prefix route and the root; the drawer's open and close are
AC4.

## Tests to write first
No test runner in frank's dashboard (see T-0221); build-output assertions after `make build-ts`,
then a browser check.
- AC1 — `the dashboard is framed by the library shell` —
  `grep -q 'class="jp-app-shell"' .next/server/app/index.html && grep -q 'aria-label="Dashboard"' .next/server/app/index.html`
  — fails today.
- AC2 — `the current route is marked` — extract the anchor for `/memory` from `memory.html`
  (`grep -o '<a[^>]*href="/memory"[^>]*>' .next/server/app/memory.html`) and check it contains
  `aria-current="page"` — fails today (the old sidebar sets no aria-current).
- AC5 — the grep above — fails today.
- AC3, AC4 — browser check (Build notes 6).

## Provides
- `dashboard/components/AppFrame.tsx` (`"use client"`): `export function AppFrame({ children }: { children: React.ReactNode })`
  rendering `AppShell` › `AppShellHeader` › `Navbar` (menu button on mobile, `NavbarBrand` "Frank",
  `NavbarActions` › `ThemeToggle`) and `AppShellSidebar` › `Sidebar aria-label="Dashboard"` ›
  `SidebarSection` › one `SidebarItem` per route, and `AppShellMain` › `children`.
- `dashboard/app/layout.tsx` renders `<AppFrame>{children}</AppFrame>` inside `TelemetryProvider`.

## Relies on
- T-0221 — `ThemeProvider` and `ThemeScript` in the root layout (the toggle needs the provider), the
  library stylesheet loaded, `dashboard/app/layout.module.css` (deleted here).

## Contract
None in the library. In frank, `components/Sidebar.tsx` (export `Sidebar`) is removed; its only
importer was `app/layout.tsx`.

## Measurement
None: no budget in frank; the shell replaces equivalent markup.

## Telemetry
None: no new RPCs or spans; `TelemetryProvider` stays the outermost client wrapper inside
`ThemeProvider`.

## Fixtures
None. Pattern: the `Dashboard` example in
`/Users/jplimack/repos/styles/packages/styles/src/components/app-shell/app-shell.examples.tsx`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. In frank, branch `T-0222/app-frame`. Read the old `dashboard/components/Sidebar.tsx` (routes and the
   active rule), the library's `app-shell.examples.tsx` (`Dashboard`), `sidebar.tsx`
   (`SidebarItem` `render` and `current`; `Sidebar` `mobileOpen`/`onMobileOpenChange`/`mobileTitle`,
   which defaults to "Navigation"), `navbar.tsx` (`NavbarBrand` `render`) and `theme-toggle.tsx`, all
   under `/Users/jplimack/repos/styles/packages/styles/src/components/`. Or ask the
   `jplimack-styles` MCP server (`styles_get_component`) for each.
2. Write `dashboard/components/AppFrame.tsx`:
   ```tsx
   "use client";

   import {
     AppShell, AppShellHeader, AppShellMain, AppShellSidebar, Button, Navbar, NavbarActions,
     NavbarBrand, Sidebar, SidebarItem, SidebarSection, ThemeToggle, useMediaQuery,
   } from "@jplimack/styles";
   import Link from "next/link";
   import { usePathname } from "next/navigation";
   import { type ReactNode, useState } from "react";

   const NAV_ITEMS = [ /* the five routes, unchanged from Sidebar.tsx */ ] as const;
   // Matches the Sidebar component's own drawer breakpoint (--jp-breakpoint-md).
   const MOBILE_QUERY = "(width < 48rem)";

   export function AppFrame({ children }: { children: ReactNode }) {
     const pathname = usePathname();
     const mobile = useMediaQuery(MOBILE_QUERY);
     const [menuOpen, setMenuOpen] = useState(false);
     return (
       <AppShell>
         <AppShellHeader>
           <Navbar>
             {mobile ? (
               <Button variant="ghost" tone="neutral" size="sm" onClick={() => setMenuOpen(true)}>
                 Menu
               </Button>
             ) : null}
             <NavbarBrand render={<Link href="/" />}>Frank</NavbarBrand>
             <NavbarActions>
               <ThemeToggle />
             </NavbarActions>
           </Navbar>
         </AppShellHeader>
         <AppShellSidebar>
           <Sidebar aria-label="Dashboard" mobileOpen={menuOpen} onMobileOpenChange={setMenuOpen}>
             <SidebarSection>
               {NAV_ITEMS.map(({ href, label }) => (
                 <SidebarItem
                   key={href}
                   render={<Link href={href} />}
                   current={href === "/" ? pathname === "/" : pathname.startsWith(href)}
                 >
                   {label}
                 </SidebarItem>
               ))}
             </SidebarSection>
           </Sidebar>
         </AppShellSidebar>
         <AppShellMain>{children}</AppShellMain>
       </AppShell>
     );
   }
   ```
3. `dashboard/app/layout.tsx`: replace the `div.frame` / `Sidebar` / `main` block with
   `<AppFrame>{children}</AppFrame>`; remove the `Sidebar` and `layout.module.css` imports. Delete
   `dashboard/components/Sidebar.tsx` and `dashboard/app/layout.module.css`.
4. Pages still have their own top margin and Tailwind heading classes; leave them (T-0223 to T-0225).
5. Gates in frank: `make build-ts`, `make lint-ts`, the AC1, AC2, AC5 greps.
6. Browser check: `cd dashboard && npm run dev` → http://localhost:3000. Desktop (1280 px): header
   with "Frank" and the toggle, sidebar with five items, the current one marked by the library's
   selected style (cyan-teal indicator), nothing else tinted. Click through all five routes: the
   marker follows. Toggle Light, Dark, Auto: header, sidebar and main all change together, no Tailwind
   neutral strip left anywhere. Reload in Dark: stays dark, no flash. Tab order: skip link, Frank,
   toggle, sidebar items, each with a visible focus ring. Narrow the window below 768 px: sidebar
   hides, "Menu" opens the drawer, a link navigates and closes it (AC4).
7. Pitfalls: `usePathname` needs a client component, so the frame is `"use client"` while the layout
   stays a server component. ADR-020: no `style={{}}`, no Tailwind class strings. Commit in frank:
   `feat(dashboard): frame the dashboard with @jplimack/styles AppShell and Sidebar`.

## Cancelled
The owner took frank out of scope on 2026-11-29: it may integrate later through ConnectRPC, APIs or A2A rather than by adopting the component library (see D-011).
