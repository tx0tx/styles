---
id: T-0364
title: Give the navigation components composed playgrounds
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0041
implements: []
depends_on: [T-0360, T-0361]
awaits: []
lanes: []
touches: [packages/styles/src/components/tabs, packages/styles/src/components/breadcrumbs, packages/styles/src/components/sub-nav, packages/styles/src/components/bottom-nav, packages/styles/src/components/navbar, packages/styles/src/components/sidebar, packages/styles/manifest.generated.json]
reuses: [T-0360]
profile: ""
relates_to: [T-0363, T-0365]
derived_from: "tasks/backlog/m1/T-0041-composed-playground.md (draft): 'Dialog, Drawer, Tabs, Menu etc.'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Tabs, Breadcrumbs, SubNav, BottomNav, Navbar and Sidebar each have a composed playground that shows the component with its items.

## Out of scope
- Overlays (T-0363), content and form components (T-0365), the gallery path (T-0361).
- NavigationMenu, Menubar, Pagination and other navigation components without a playground today: unchanged.

## Acceptance criteria
- AC1. Given the six playground files below, when `make generate` runs, then each of `tabs`, `breadcrumbs`, `sub-nav`, `bottom-nav`, `navbar` and `sidebar` has a `playgroundJsx` in `manifest.generated.json` whose first line is, respectively, `<Tabs {...props}>`, `<Breadcrumbs {...props}>`, `<SubNav {...props}>`, `<BottomNav {...props}>`, `<Navbar {...props}>` and `<div style={{ blockSize: "28rem" }}>` (Sidebar's wrapper; its second line is `  <Sidebar {...props}>`).
- AC2. Given the generated suite, when `make test` runs, then the six blocks `Tabs playground`, `Breadcrumbs playground`, `SubNav playground`, `BottomNav playground`, `Navbar playground` and `Sidebar playground` pass `renders on the server` and `renders on the client without accessibility violations`. Positive control: before the files exist none of these six block names appears in the test output.
- AC3. Given each component's `meta.playground` after the change, when read from the manifest, then it equals the table below exactly.
- AC4. Given the dev gallery (http://localhost:5173) with T-0361's composed path, when `#/components/tabs`, `#/components/breadcrumbs`, `#/components/sub-nav`, `#/components/bottom-nav`, `#/components/navbar` and `#/components/sidebar` are opened in light and in dark, then each Playground preview frame shows the full composed component (its items, not a bare root) in the scheme's colours (light: paper surface, dark ink text; dark: dark surface, light text); setting Tabs `variant` to `pills`, Navbar `collapseBelow` to `lg`, and checking Sidebar `collapsed` each visibly change the preview, and the code block's first line shows the new attribute (for example `<Tabs defaultValue="overview" variant="pills">`).

## The six files
Each is `packages/styles/src/components/<slug>/<slug>.playground.tsx`, written exactly like `dialog.playground.tsx` (T-0360 Build notes 4): `export function Playground(props: <Root>Props) { return ( … ); }`, the JSX copied verbatim from the source example except that the root element's attributes are removed and `{...props}` is put in their place. Those literal root attributes move into `meta.playground.props`, merged over the props already there (the example's value wins; existing keys keep their position, new keys go last). Imports: only the names the JSX uses, plus `type <Root>Props`, from the same paths the examples file uses, sorted by name as Biome sorts them; never `useState`.

| Slug | Root | Source example | Root attributes in the example | Imports | `meta.playground` after |
|---|---|---|---|---|---|
| tabs | `Tabs` | `Underline` | `defaultValue="overview"` | `Tab`, `Tabs`, `TabsList`, `TabsPanel`, `type TabsProps` from `./tabs.tsx` | `{ props: { defaultValue: "overview" } }` (new: add `playground: { props: { defaultValue: "overview" } },` after `related`) |
| breadcrumbs | `Breadcrumbs` | `Basic` | none | `BreadcrumbItem`, `Breadcrumbs`, `type BreadcrumbsProps` from `./breadcrumbs.tsx` | `{ props: { maxItems: 4 } }` (unchanged) |
| sub-nav | `SubNav` | `Underline` | `aria-label="Project sections"` | `SubNav`, `SubNavItem`, `type SubNavProps` from `./sub-nav.tsx` | `{ props: { variant: "underline", "aria-label": "Project sections" } }` (unchanged) |
| bottom-nav | `BottomNav` | `Basic` | `aria-label="Primary"` | `BellIcon`, `CalendarIcon`, `InboxIcon`, `SearchIcon` from `../../internal/icons.tsx`; `BottomNav`, `BottomNavItem`, `type BottomNavProps` from `./bottom-nav.tsx` | `{ props: { position: "sticky", showBelow: "always", "aria-label": "Primary" } }` |
| navbar | `Navbar` | `Basic` | none | `Button` from `../button/button.tsx`; `Navbar`, `NavbarActions`, `NavbarBrand`, `NavbarItem`, `NavbarMenuToggle`, `NavbarNav`, `type NavbarProps` from `./navbar.tsx` | `{ props: { sticky: false, collapseBelow: "md" } }` (unchanged) |
| sidebar | `Sidebar` | `Basic` (keep the wrapping `<div style={{ blockSize: "28rem" }}>`; the spread goes on `<Sidebar>`) | `aria-label="Workspace"` | `BellIcon`, `CalendarIcon`, `InboxIcon`, `SearchIcon` from `../../internal/icons.tsx`; `Badge` from `../badge/badge.tsx`; `Sidebar`, `SidebarFooter`, `SidebarHeader`, `SidebarItem`, `type SidebarProps`, `SidebarSection`, `SidebarToggle` from `./sidebar.tsx` | `{ props: { collapsed: false, "aria-label": "Workspace" } }` |

Check each import list against the JSX you copied: it must contain exactly the components and icons the copied tree uses (`make typecheck` and Biome reject unused or missing imports).

## Cases not decided here
None: the inputs are fixed by the table.

## Tests to write first
- AC1 — after `make generate`, `jq -r '.components[] | select(.slug == "tabs" or .slug == "breadcrumbs" or .slug == "sub-nav" or .slug == "bottom-nav" or .slug == "navbar" or .slug == "sidebar") | "\(.slug) \((.playgroundJsx // "none") | split("\n")[0])"' packages/styles/manifest.generated.json` prints exactly, in manifest order: `bottom-nav <BottomNav {...props}>`, `breadcrumbs <Breadcrumbs {...props}>`, `navbar <Navbar {...props}>`, `sidebar <div style={{ blockSize: "28rem" }}>`, `sub-nav <SubNav {...props}>`, `tabs <Tabs {...props}>`; before the files exist every line ends `none`. Recorded in the report.
- AC2 — the generated suite in `packages/styles/src/manifest.test.tsx` (vitest project `styles`, from T-0360), `make test` — the six blocks appear and pass; before the files exist they are absent. Add one file at a time and rerun `make generate && make test`.
- AC3 — `jq -c '.components[] | select(.slug == "tabs" or .slug == "breadcrumbs" or .slug == "sub-nav" or .slug == "bottom-nav" or .slug == "navbar" or .slug == "sidebar") | [.slug, .playground]' packages/styles/manifest.generated.json` prints exactly `["bottom-nav",{"props":{"position":"sticky","showBelow":"always","aria-label":"Primary"}}]`, `["breadcrumbs",{"props":{"maxItems":4}}]`, `["navbar",{"props":{"sticky":false,"collapseBelow":"md"}}]`, `["sidebar",{"props":{"collapsed":false,"aria-label":"Workspace"}}]`, `["sub-nav",{"props":{"variant":"underline","aria-label":"Project sections"}}]`, `["tabs",{"props":{"defaultValue":"overview"}}]`; before the change the tabs line ends `null`, bottom-nav lacks `aria-label` and sidebar's `aria-label` is `"Sidebar"`. Recorded in the report.
- AC4 — browser check, light and dark, recorded in the report.

## Provides
- Six `<slug>.playground.tsx` files, each `export function Playground(props: <Root>Props)`.
- `playgroundJsx` in the manifest for these six slugs (AC1); T-0366 relies on `breadcrumbs`, `sub-nav`, `bottom-nav`, `navbar` and `sidebar` having it.

## Relies on
- T-0360 — the `<slug>.playground.tsx` convention, `extractPlaygroundJsx(slug: string, rootName: string, source: string): string`'s accepted shape, `dialog.playground.tsx` as the pattern, and the generated `"$name playground"` suite.
- T-0361 — the gallery's composed playground path, for AC4 only (edge proposed in the grooming report).

## Contract
Additive data only: new optional `playgroundJsx` values in the published manifest and updated playground props. Commit as `feat:`.

## Measurement
- Benchmark: None: no hot path. Size: `make pack-check` passes.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None beyond the source examples in the table.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `dialog.playground.tsx` (pattern) and each source example in the table.
2. BottomNav with `position: "sticky"` pins to the preview's bottom edge; that is the intended look. The copied tree is identical to the source example apart from the moved root attributes, and the example passes axe today; when a playground block still reports an axe violation, stop and report the violation instead of changing the copy.
3. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`, `make lint` (unsandboxed; when it cannot run, say so). Then the AC1 and AC3 `jq` checks and the AC4 browser check.
4. Contract pitfalls: realistic copy (copied from the examples); no component file edits; no new icons (the examples' icons come from `internal/icons.tsx`).
