---
id: T-0306
title: Add the dashboard page recipe
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0030
implements: []
depends_on: [T-0303, T-0305, T-0310]
awaits: []
lanes: []
touches: [packages/styles/src/recipes/dashboard.recipe.tsx, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/recipes.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0303]
profile: ""
relates_to: [T-0304]
derived_from: "T-0030 draft — dashboard composition"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
An agent can start an app dashboard (shell, navigation, key figures, recent records) from a tested recipe.

## Out of scope
- Charts: the recipe stays on the main entry so apps need no optional peer; a chart variant is not planned.
- The recipe mechanism, MCP tools and gallery pages — T-0303, T-0304, T-0305.
- A theme toggle in the navbar: `ThemeToggle` needs a `ThemeProvider`, which an app renders once at its root, not in a page.

## Acceptance criteria
- AC1. Given `make generate`, then `manifest.recipes` contains slug `dashboard`, title "Dashboard", and its `components` include `AppShell`, `Navbar`, `Sidebar`, `PageHeader`, `Stat`, `Card`, `DataTable` and `Badge`.
- AC2. Given the generated suites, then the dashboard recipe renders on the server, renders on the client with zero axe violations, and passes `validateUsage` with no issues and nothing unparsed (T-0303's `recipes.test.tsx` and `packages/mcp/src/recipes.test.ts`).
- AC3. Given the rendered recipe, then its six lucide icons (five sidebar items and the Export button) each carry `aria-hidden="true"` and `width="1em"`, and the sidebar link "Overview" has `aria-current="page"`.

## Cases not decided here
None: the recipe is static sample content; the mobile sidebar state and each component's behaviour are owned and tested by AppShell, Sidebar and the other components.

## Tests to write first
- AC1 — add the row `dashboard: ["AppShell", "Navbar", "Sidebar", "PageHeader", "Stat", "Card", "DataTable", "Badge"]` to `EXPECTED_COMPONENTS` in `packages/styles/src/recipes/recipes.test.tsx` (vitest project `styles`) — T-0303's "every recipe uses at least its expected components" then asserts that the `dashboard` recipe's `components` contain each of the eight names; fails until done because T-0303's "every row has a recipe" check finds no manifest recipe with slug `dashboard`.
- AC2 — T-0303's per-recipe `describe.each(manifest.recipes)` cases for `dashboard`: `renderToString(<DashboardPage />)` is not `""`, `axeViolations(container)` equals `[]`, and in `packages/mcp/src/recipes.test.ts` `validateUsage(manifest, recipe.code)` has `issues` equal to `[]`, `unparsed` equal to `[]` and a non-empty `checked`. No test is written here; before the work no `dashboard` case exists and the AC1 row fails, and afterwards `make test FILTER=recipes` lists the `dashboard` cases as passing.
- AC3 — "dashboard icons are decorative and Overview is current" — new test in the same `recipes.test.tsx` — `render(<DashboardPage />)` (imported from `./dashboard.recipe.tsx`), then `const icons = container.querySelectorAll("svg.lucide")`; asserts `icons` has length `6`, every icon has attribute `aria-hidden` equal to `"true"` and `width` equal to `"1em"` (the selector is `svg.lucide` because `StatDelta` renders internal arrow icons without that class), and `screen.getByRole("link", { name: "Overview" })` has attribute `aria-current` equal to `"page"` — fails until done because `./dashboard.recipe.tsx` does not exist. jsdom's `matchMedia` stub in `tools/test-setup.ts` reports no match, so `useMediaQuery` is false and the sidebar renders once, outside the Drawer.

## Provides
- `packages/styles/src/recipes/dashboard.recipe.tsx` exporting `DashboardPage`; entry `{ slug: "dashboard", title: "Dashboard", description: "An app shell with sidebar navigation, four key figures and a table of recent orders." }` in `recipes.meta.ts`.

## Relies on
- T-0303 — the recipe convention (`<slug>.recipe.tsx`, one `export function <PascalName>()`, relative library imports), `recipes.meta.ts`, the `EXPECTED_COMPONENTS` table in `packages/styles/src/recipes/recipes.test.tsx`, `packages/mcp/src/recipes.test.ts` and `RecipeDoc.components`. This recipe also imports a hook (`useMediaQuery`) by relative path: the generator's existing `libraryImports` publishes any relative import whose name has no component path as `@jplimack/styles` (which exports `useMediaQuery` through `packages/styles/src/hooks/index.ts`), and T-0303's `components` list must skip names that are not component parts.
- T-0305 — the gallery route `#/docs/recipes/<slug>`, for the browser check.
- T-0310 — `lucide-react` installed as a devDependency of `@jplimack/styles` and the `<NameIcon size="1em" aria-hidden />` rule.

## Contract
None: new manifest data only.

## Measurement
- Size: adds ~6 kB to `manifest.generated.json`; no budget.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
The recipe's sample data (in the file).

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read the AppShell example `Dashboard` in `packages/styles/src/components/app-shell/app-shell.examples.tsx` (its `useState` for the mobile sidebar and `useMediaQuery`), and the props of AppShell, Navbar, Sidebar, Stat, Grid, DataTable, Badge, Avatar and PageHeader in `packages/styles/manifest.generated.json` (`partDocs`).
2. Imports (relative, as T-0303's convention requires): `useState` from `react`; `useMediaQuery` from `../hooks/use-media-query.ts`; `DownloadIcon, LayoutDashboardIcon, PackageIcon, SettingsIcon, ShoppingCartIcon, UsersIcon` from `lucide-react`; `AppShell, AppShellHeader, AppShellMain, AppShellSidebar` from `../components/app-shell/app-shell.tsx`; `Avatar`, `Badge`, `Button`, `Card, CardContent, CardHeader, CardTitle`, `DataTable`, `Grid`, `Logo`, `Navbar, NavbarActions, NavbarBrand`, `PageHeader`, `Sidebar, SidebarItem, SidebarSection`, `Stack`, `Stat, StatDelta, StatHelp, StatLabel, StatValue`, each from `../components/<slug>/<slug>.tsx`. No `ThemeToggle`: it throws outside a `ThemeProvider`, and the generated suites render the recipe without one.
3. Module-level constants, between the imports and the function (the generator copies `const` blocks found there into the published code when the function uses them):
   ```tsx
   const CURRENCY = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

   const ORDERS = [
     { id: "#1042", customer: "Northwind Traders", status: "Paid", total: 129.5 },
     { id: "#1041", customer: "Globex Logistics", status: "Pending", total: 42 },
     { id: "#1040", customer: "Initech Software", status: "Paid", total: 310.25 },
     { id: "#1039", customer: "Umbrella Health", status: "Refunded", total: 18.99 },
     { id: "#1038", customer: "Stark Fabrication", status: "Paid", total: 76.4 },
     { id: "#1037", customer: "Wayne Freight", status: "Pending", total: 254 },
   ];
   ```
4. `export function DashboardPage()`:
   - `const [sidebarOpen, setSidebarOpen] = useState(false);` and `const mobile = useMediaQuery("(width < 48rem)");`.
   - Root `<AppShell>` holding, in order, `AppShellHeader`, `AppShellSidebar` and `AppShellMain` (no `AppShellFooter`).
   - `AppShellHeader` > `Navbar`: first `{mobile ? (<Button variant="ghost" tone="neutral" size="sm" onClick={() => setSidebarOpen(true)}>Menu</Button>) : null}`; then `<NavbarBrand href="/"><Logo /></NavbarBrand>`; then `<NavbarActions><Avatar name="Ada Lovelace" size="sm" /></NavbarActions>`. No `NavbarNav` or `NavbarMenuToggle` (navigation is in the sidebar).
   - `AppShellSidebar` > `<Sidebar aria-label="Main" mobileOpen={sidebarOpen} onMobileOpenChange={setSidebarOpen}>` > `<SidebarSection title="Store">` with `SidebarItem`s: `href="/" icon={<LayoutDashboardIcon size="1em" aria-hidden />} current` "Overview"; `href="/orders" icon={<ShoppingCartIcon size="1em" aria-hidden />} badge={<Badge size="sm">12</Badge>}` "Orders"; `href="/customers" icon={<UsersIcon size="1em" aria-hidden />}` "Customers"; `href="/products" icon={<PackageIcon size="1em" aria-hidden />}` "Products"; then `<SidebarSection title="Account">` with `href="/settings" icon={<SettingsIcon size="1em" aria-hidden />}` "Settings".
   - `AppShellMain` > `<Stack gap="8">`:
     - `<PageHeader title="Overview" description="Store performance for November 2026." actions={<Button variant="outline" startIcon={<DownloadIcon size="1em" aria-hidden />}>Export</Button>} />`.
     - `<Grid columns={4} minItemWidth="14rem" gap="4">` of four `<Card>`s, each holding one `Stat` written `<Stat><StatLabel>Revenue</StatLabel><StatValue>$48,210</StatValue><StatDelta direction="up">12.4%</StatDelta><StatHelp>vs October</StatHelp></Stat>`: Revenue "$48,210" `direction="up"` "12.4%"; Orders "1,284" `direction="up"` "4.1%"; Average order "$37.55" `direction="down"` "1.2%"; Refunds "18" `direction="down" positiveIsGood={false}` "3". Every `StatHelp` reads "vs October".
     - `<Card><CardHeader><CardTitle level={2}>Recent orders</CardTitle></CardHeader><CardContent>` > `DataTable` with `caption="Recent orders"`, `data={ORDERS}`, `getRowId={(row) => row.id}` and columns written inline in the JSX (inline keeps the row type inferred, so no `DataTableColumn` type import is needed):
       ```tsx
       columns={[
         { id: "id", header: "Order", accessor: "id" },
         { id: "customer", header: "Customer", accessor: "customer" },
         {
           id: "status",
           header: "Status",
           accessor: "status",
           cell: ({ row }) => (
             <Badge
               tone={row.status === "Paid" ? "success" : row.status === "Pending" ? "warning" : "neutral"}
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
       ```
5. Register `{ slug: "dashboard", title: "Dashboard", description: "An app shell with sidebar navigation, four key figures and a table of recent orders." }` in `packages/styles/src/recipes/recipes.meta.ts`, keeping the array sorted by `slug`.
6. Browser check: `make gallery`, open `#/docs/recipes/dashboard`, look at the "Preview" tab at Full width, Tablet and Phone preview widths. In light: four stat cards in one row at Full width, wrapping to two at Tablet and one at Phone; the Revenue and Orders deltas show an up arrow in the success colour, Average order a down arrow in the danger colour, and Refunds a down arrow in the success colour; the Status badges are green (Paid), amber (Pending) and grey (Refunded); at Phone width the sidebar is gone and a "Menu" button in the navbar opens it as a drawer; the orders table scrolls inside its card rather than widening the page. In dark: the same layout, card and sidebar surfaces are dark with light text, the badge and delta colours stay distinguishable, and no element keeps a white background.
7. Gates: `make generate`, `make generate-check` (after staging), `make typecheck`, `make test FILTER=recipes`, `make test`, `make gallery-build`, `make lint` (unsandboxed).
