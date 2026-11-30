---
id: T-0306
title: Add the dashboard page recipe
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: ""
implements: []
depends_on: [T-0303, T-0305, T-0310]
awaits: []
lanes: []
touches: [packages/styles/src/recipes/dashboard.recipe.tsx, packages/styles/src/recipes/dashboard.test.tsx, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/recipes.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0303]
profile: ""
relates_to: [T-0304]
derived_from: "the page-recipes draft of E-004 (dashboard composition); ADR-0004, the manifest drives the gallery, the MCP server and the generated tests"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0303, T-0305, T-0310]
---

## Outcome
An agent can start an app dashboard (shell, navigation, key figures, recent records) from a tested recipe.

## Out of scope
- Charts: the recipe stays on the main entry so apps need no optional peer; a chart variant is not planned.
- The recipe mechanism, MCP tools and gallery pages: T-0303, T-0304, T-0305 (all done).
- A theme toggle in the navbar: `ThemeToggle` needs a `ThemeProvider`, which an app renders once at its root, not in a page.
- Previews that nest the recipe's `<main>` inside the gallery's own `<main>`: a gallery concern, not tested by this task.

## Acceptance criteria
- AC1. Given `make generate`, then `manifest.recipes` contains slug `dashboard`, title "Dashboard", and its `components` include `AppShell`, `Navbar`, `Sidebar`, `PageHeader`, `Stat`, `Card`, `DataTable` and `Badge`.
- AC2. Given the generated suites, then the dashboard recipe renders on the server, renders on the client with zero axe violations, imports only public entry points, and passes `validateUsage` with no issues and nothing unparsed.
- AC3. Given the rendered recipe, then its six lucide icons (five sidebar items and the Export button) each carry `aria-hidden="true"` and `width="1em"`, and the sidebar link "Overview" has `aria-current="page"`.

## Cases not decided here
None: the recipe is static sample content; the mobile sidebar state and each component's behaviour are owned and tested by AppShell, Sidebar and the other components.

## Tests to write first
- AC1: in `packages/styles/src/recipes/recipes.test.tsx` (vitest project `styles`), add the row `dashboard: ["AppShell", "Navbar", "Sidebar", "PageHeader", "Stat", "Card", "DataTable", "Badge"],` to `EXPECTED_COMPONENTS`. The existing per-recipe test "uses at least its expected components" then asserts `recipe.components` contains each of the eight names. Fails before: "recipes > has an expected-components row for every recipe" compares the sorted keys `["dashboard", "settings"]` with the manifest slugs `["settings"]` (seen failing in pre-flight).
- AC2: no new test. The existing `describe.each(manifest.recipes)` cases in `recipes.test.tsx` ("renders on the server": `renderToString` is not `""`; "renders on the client without accessibility violations": `axeViolations(container)` equals `[]`; "imports only public entry points") and in `packages/mcp/src/recipes.test.ts` ("passes styles_validate_usage": `issues` and `unparsed` equal `[]`, `checked` is non-empty) gain a `recipe dashboard` entry. Fails before: no `recipe dashboard` case exists, and the AC1 row fails as above.
- AC3: new file `packages/styles/src/recipes/dashboard.test.tsx` (own file so parallel recipe tasks do not edit the same lines), test "dashboard icons are decorative and Overview is current": `container.querySelectorAll("svg.lucide")` has length `6`; each has `aria-hidden` equal to `"true"` and `width` equal to `"1em"`; `screen.getByRole("link", { name: "Overview" })` has `aria-current` equal to `"page"`. The selector is `svg.lucide` because `StatDelta` renders its own arrow icons without that class. jsdom's `matchMedia` stub in `tools/test-setup.ts` reports no match, so the sidebar renders once, outside the Drawer. Fails before: the import `./dashboard.recipe.tsx` does not resolve (seen in pre-flight: "Failed to resolve import").

## Provides
- `packages/styles/src/recipes/dashboard.recipe.tsx` exporting `DashboardPage`; entry `{ slug: "dashboard", title: "Dashboard", description: "An app shell with sidebar navigation, four key figures and a table of recent orders." }` in `recipes.meta.ts`.

## Relies on
- T-0303: the recipe convention (`<slug>.recipe.tsx`, one `export function <PascalName>()`, relative library imports), `recipes.meta.ts`, the `EXPECTED_COMPONENTS` table in `packages/styles/src/recipes/recipes.test.tsx`, `packages/mcp/src/recipes.test.ts` and `RecipeDoc.components`. The generator publishes the relative `useMediaQuery` import as `@jplimack/styles` and leaves it out of `components` (checked in pre-flight).
- T-0305: the gallery route `#/docs/recipes/<slug>`, for the browser check.
- T-0310: `lucide-react` 1.81.0 as a devDependency of `@jplimack/styles` and the `<NameIcon size="1em" aria-hidden />` rule.

## Contract
None: new manifest data only.

## Measurement
- Gallery first load (`make gallery-budget`, gzip bytes of initial JavaScript): before 899_682 on the wave-4 tree (commit 7cf2774); with this recipe alone 902_838 (+3_156); with all four wave-5 recipes 908_882. Budget 910_000 (T-0437, unchanged by this task). Initial CSS stays 44_353 of 60_000.
- Eval gate: None: no eval applies to a UI recipe.

## Telemetry
None: a UI library emits none.

## Fixtures
The recipe's sample data (in the file).

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: T-0303's `settings.recipe.tsx` (structure) and the AppShell example `Dashboard` in `packages/styles/src/components/app-shell/app-shell.examples.tsx` (the mobile sidebar wiring).
- Pre-flight 2026-11-30 on a copy of commit 7cf2774 with all four wave-5 recipes applied exactly as written in their Build notes: `make generate` (5 recipes; dashboard `components` = AppShell, Avatar, Badge, Button, Card, DataTable, Grid, Logo, Navbar, PageHeader, Sidebar, Stack, Stat), `make typecheck`, `make test FILTER=recipes` (7 files, 51 tests), `make test` (127 files, 2451 tests), `make examples-check` (541 snippets, 0 errors), `make pack-check` and `make gallery-budget` all passed; Biome reported the files below as formatted. `make lint`, `make test-react18` and the browser check were not run (unsandboxed or interactive).
- Changed in pre-flight: `Grid columns={4}` dropped (Grid ignores `columns` when `minItemWidth` is set); test names corrected to the ones T-0303 built; the AC3 test moved to its own file; the browser check now separates the preview-width control (container queries) from the window width (AppShell, Navbar and Sidebar use viewport media queries).

## Merge notes
T-0306 (dashboard), T-0307 (landing-page), T-0308 (sign-in) and T-0309 (resource-list) are built in parallel worktrees. Each one's recipe file and test file are new and private to it; the only shared hand-edited files are `recipes.meta.ts` and the `EXPECTED_COMPONENTS` table in `recipes.test.tsx`, plus the generated `manifest.generated.json`.
- This task inserts its `recipes.meta.ts` entry as the first element of the array, directly after the line `export default [`, and its `EXPECTED_COMPONENTS` row directly before the line `  settings: ["Card", "Field", "PageHeader", "Switch"],`. Order has no effect on behaviour: `tools/manifest.ts` sorts `manifest.recipes` by slug, and the test sorts the table's keys.
- dashboard, landing-page and resource-list all insert directly before `settings`, so git reports a conflict in those two places when the second and third of them merge. The lead resolves it by keeping every side's entry and row, in slug order (dashboard, landing-page, resource-list, settings, sign-in).
- `manifest.generated.json` is never merged by hand: the lead takes either side, runs `make generate`, then `make test FILTER=recipes` and `make gallery-budget` on the merged tree (pre-flight, all four merged: 51 recipe tests pass and the first load is 908_882 of 910_000 bytes).

## Build notes
1. Create `packages/styles/src/recipes/dashboard.recipe.tsx` with exactly this content (verified in pre-flight; no `"use client"` directive, per T-0303):
```tsx
import {
  DownloadIcon,
  LayoutDashboardIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
} from "../components/app-shell/app-shell.tsx";
import { Avatar } from "../components/avatar/avatar.tsx";
import { Badge } from "../components/badge/badge.tsx";
import { Button } from "../components/button/button.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "../components/card/card.tsx";
import { DataTable } from "../components/data-table/data-table.tsx";
import { Grid } from "../components/grid/grid.tsx";
import { Logo } from "../components/logo/logo.tsx";
import { Navbar, NavbarActions, NavbarBrand } from "../components/navbar/navbar.tsx";
import { PageHeader } from "../components/page-header/page-header.tsx";
import { Sidebar, SidebarItem, SidebarSection } from "../components/sidebar/sidebar.tsx";
import { Stack } from "../components/stack/stack.tsx";
import { Stat, StatDelta, StatHelp, StatLabel, StatValue } from "../components/stat/stat.tsx";
import { useMediaQuery } from "../hooks/use-media-query.ts";

const CURRENCY = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const ORDERS = [
  { id: "#1042", customer: "Northwind Traders", status: "Paid", total: 129.5 },
  { id: "#1041", customer: "Globex Logistics", status: "Pending", total: 42 },
  { id: "#1040", customer: "Initech Software", status: "Paid", total: 310.25 },
  { id: "#1039", customer: "Umbrella Health", status: "Refunded", total: 18.99 },
  { id: "#1038", customer: "Stark Fabrication", status: "Paid", total: 76.4 },
  { id: "#1037", customer: "Wayne Freight", status: "Pending", total: 254 },
];

export function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobile = useMediaQuery("(width < 48rem)");
  return (
    <AppShell>
      <AppShellHeader>
        <Navbar>
          {mobile ? (
            <Button variant="ghost" tone="neutral" size="sm" onClick={() => setSidebarOpen(true)}>
              Menu
            </Button>
          ) : null}
          <NavbarBrand href="/">
            <Logo />
          </NavbarBrand>
          <NavbarActions>
            <Avatar name="Ada Lovelace" size="sm" />
          </NavbarActions>
        </Navbar>
      </AppShellHeader>
      <AppShellSidebar>
        <Sidebar aria-label="Main" mobileOpen={sidebarOpen} onMobileOpenChange={setSidebarOpen}>
          <SidebarSection title="Store">
            <SidebarItem href="/" icon={<LayoutDashboardIcon size="1em" aria-hidden />} current>
              Overview
            </SidebarItem>
            <SidebarItem
              href="/orders"
              icon={<ShoppingCartIcon size="1em" aria-hidden />}
              badge={<Badge size="sm">12</Badge>}
            >
              Orders
            </SidebarItem>
            <SidebarItem href="/customers" icon={<UsersIcon size="1em" aria-hidden />}>
              Customers
            </SidebarItem>
            <SidebarItem href="/products" icon={<PackageIcon size="1em" aria-hidden />}>
              Products
            </SidebarItem>
          </SidebarSection>
          <SidebarSection title="Account">
            <SidebarItem href="/settings" icon={<SettingsIcon size="1em" aria-hidden />}>
              Settings
            </SidebarItem>
          </SidebarSection>
        </Sidebar>
      </AppShellSidebar>
      <AppShellMain>
        <Stack gap="8">
          <PageHeader
            title="Overview"
            description="Store performance for November 2026."
            actions={
              <Button variant="outline" startIcon={<DownloadIcon size="1em" aria-hidden />}>
                Export
              </Button>
            }
          />
          <Grid minItemWidth="14rem" gap="4">
            <Card>
              <Stat>
                <StatLabel>Revenue</StatLabel>
                <StatValue>$48,210</StatValue>
                <StatDelta direction="up">12.4%</StatDelta>
                <StatHelp>vs October</StatHelp>
              </Stat>
            </Card>
            <Card>
              <Stat>
                <StatLabel>Orders</StatLabel>
                <StatValue>1,284</StatValue>
                <StatDelta direction="up">4.1%</StatDelta>
                <StatHelp>vs October</StatHelp>
              </Stat>
            </Card>
            <Card>
              <Stat>
                <StatLabel>Average order</StatLabel>
                <StatValue>$37.55</StatValue>
                <StatDelta direction="down">1.2%</StatDelta>
                <StatHelp>vs October</StatHelp>
              </Stat>
            </Card>
            <Card>
              <Stat>
                <StatLabel>Refunds</StatLabel>
                <StatValue>18</StatValue>
                <StatDelta direction="down" positiveIsGood={false}>
                  3
                </StatDelta>
                <StatHelp>vs October</StatHelp>
              </Stat>
            </Card>
          </Grid>
          <Card>
            <CardHeader>
              <CardTitle level={2}>Recent orders</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                caption="Recent orders"
                data={ORDERS}
                getRowId={(row) => row.id}
                columns={[
                  { id: "id", header: "Order", accessor: "id" },
                  { id: "customer", header: "Customer", accessor: "customer" },
                  {
                    id: "status",
                    header: "Status",
                    accessor: "status",
                    cell: ({ row }) => (
                      <Badge
                        tone={
                          row.status === "Paid"
                            ? "success"
                            : row.status === "Pending"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {row.status}
                      </Badge>
                    ),
                  },
                  {
                    id: "total",
                    header: "Total",
                    accessor: "total",
                    align: "end",
                    cell: ({ value }) => CURRENCY.format(value as number),
                  },
                ]}
              />
            </CardContent>
          </Card>
        </Stack>
      </AppShellMain>
    </AppShell>
  );
}
```
2. In `packages/styles/src/recipes/recipes.meta.ts`, insert as the first array element, directly after `export default [`:
```ts
  {
    slug: "dashboard",
    title: "Dashboard",
    description:
      "An app shell with sidebar navigation, four key figures and a table of recent orders.",
  },
```
3. In `packages/styles/src/recipes/recipes.test.tsx`, insert the AC1 row directly before the `settings` row of `EXPECTED_COMPONENTS`. Change nothing else in that file.
4. Create `packages/styles/src/recipes/dashboard.test.tsx` with exactly this content:
```tsx
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { DashboardPage } from "./dashboard.recipe.tsx";

it("dashboard icons are decorative and Overview is current", () => {
  const { container } = render(<DashboardPage />);
  const icons = [...container.querySelectorAll("svg.lucide")];
  expect(icons).toHaveLength(6);
  for (const icon of icons) {
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.getAttribute("width")).toBe("1em");
  }
  expect(screen.getByRole("link", { name: "Overview" }).getAttribute("aria-current")).toBe("page");
});
```
5. Browser check: `make gallery`, open `http://localhost:5173/#/docs/recipes/dashboard` in a window 1440 px wide, "Preview" tab, preview width "Full width". In light: the sidebar shows "Store" (Overview highlighted as current, Orders with a "12" badge, Customers, Products) and "Account" (Settings); the four stat cards sit in rows of as many as fit at 14rem each; Revenue and Orders show an up arrow in the success colour, Average order a down arrow in the danger colour, Refunds a down arrow in the success colour; the Status badges are green (Paid), amber (Pending) and grey (Refunded); at preview width "Phone · 375" the stat cards stack one per row and the orders table scrolls inside its card rather than widening the page. Then narrow the browser window itself below 768 px (DevTools device toolbar, 375 px): the sidebar column is gone and a "Menu" button in the navbar opens it as a drawer (these follow the viewport, not the preview width). In dark (theme switch in the gallery header): the same layout, card and sidebar surfaces are dark with light text, badge and delta colours stay distinguishable, and no element keeps a white background.
6. Gates, in order: `make generate`, `make fmt` (unsandboxed), `make typecheck`, `make test FILTER=recipes`, `make test`, `make examples-check`, `make gallery-budget` (prints the `initial JavaScript` figure; quote it in the report), `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run. `make generate-check` compares against the git index, so the builder does not run it; the lead runs it after staging the change. Do not edit `tools/gallery-budget.ts`: T-0438 edits `GALLERY_RULES` in the same wave, and the lead applies T-0437's ratchet rule once after the wave merges.

## Evidence
- Built by a Haiku builder from this specification, commit 6a3ea6e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2470 passed. `make test-react18`: 2470 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 909,463 / 920,000 JS. `make mcp-inspect`: stdio and http. `make test-consumers`: 3 built. `make test-e2e`: 11 passed.
