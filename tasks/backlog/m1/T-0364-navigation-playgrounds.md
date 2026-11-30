---
id: T-0364
title: Give the navigation components composed playgrounds
kind: feature
state: done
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
touches: [packages/styles/src/components/tabs, packages/styles/src/components/breadcrumbs, packages/styles/src/components/sub-nav, packages/styles/src/components/bottom-nav, packages/styles/src/components/navbar, packages/styles/src/components/sidebar, packages/styles/manifest.generated.json, tools/gallery-budget.ts]
reuses: [T-0360]
profile: ""
relates_to: [T-0363, T-0365]
derived_from: "tasks/backlog/m1/T-0041-composed-playground.md (draft): 'Dialog, Drawer, Tabs, Menu etc.'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0360, T-0361]
---

## Outcome
Tabs, Breadcrumbs, SubNav, BottomNav, Navbar and Sidebar each have a composed playground that shows the component with its items.

## Out of scope
- Overlays (T-0363), content and form components (T-0365), the gallery path (T-0361).
- How the playgrounds look in a browser: not checked (browser checks are not run); AC4 proves the gallery build emits each file.
- NavigationMenu, Menubar, Pagination and other navigation components without a playground today: unchanged.

## Acceptance criteria
- AC1. Given the six playground files below, when `make generate` runs, then each of `tabs`, `breadcrumbs`, `sub-nav`, `bottom-nav`, `navbar` and `sidebar` has a `playgroundJsx` in `manifest.generated.json` whose first line is, respectively, `<Tabs {...props}>`, `<Breadcrumbs {...props}>`, `<SubNav {...props}>`, `<BottomNav {...props}>`, `<Navbar {...props}>` and `<div style={{ blockSize: "28rem" }}>` (Sidebar's wrapper; its second line is `  <Sidebar {...props}>`).
- AC2. Given the generated suite, when `make test` runs, then the six blocks `Tabs playground`, `Breadcrumbs playground`, `SubNav playground`, `BottomNav playground`, `Navbar playground` and `Sidebar playground` pass `renders on the server` and `renders on the client without accessibility violations`. Positive control: before the files exist none of these six block names appears in the test output.
- AC3. Given each component's `meta.playground` after the change, when read from the manifest, then it equals the table below exactly.
- AC4. Given `GALLERY_RULES.lazyChunks` in `tools/gallery-budget.ts` extended with `"tabs.playground"`, `"breadcrumbs.playground"`, `"sub-nav.playground"`, `"bottom-nav.playground"`, `"navbar.playground"` and `"sidebar.playground"`, when `make gallery-budget` runs, then it exits 0 (each playground file is emitted as its own chunk, loaded on demand, through T-0361's playground glob). Positive control: with the entries added and the playground files not yet created, the same command fails with `error: lazy chunk tabs.playground was not emitted` (the check names each missing chunk; observed for an absent file on the pre-flight copy).

## The six files
Each is `packages/styles/src/components/<slug>/<slug>.playground.tsx`, written exactly like `dialog.playground.tsx` (T-0360 Build notes 4): `export function Playground(props: <Root>Props) { return ( … ); }`, the JSX copied verbatim from the source example except that the root element's attributes are removed and `{...props}` is put in their place. Those literal root attributes move into `meta.playground.props`, merged over the props already there (the example's value wins; existing keys keep their position, new keys go last). Imports: only the names the JSX uses, plus `type <Root>Props`, from the same paths the examples file uses, sorted by name as Biome sorts them; never `useState`.

| Slug | Root | Source example | Root attributes in the example | Imports | `meta.playground` after |
|---|---|---|---|---|---|
| tabs | `Tabs` | `Underline` | `defaultValue="overview"` | `Tab`, `Tabs`, `TabsList`, `TabsPanel`, `type TabsProps` from `./tabs.tsx` | `{ props: { defaultValue: "overview" } }` (new: add `playground: { props: { defaultValue: "overview" } },` after `related`) |
| breadcrumbs | `Breadcrumbs` | `Basic` | none | `BreadcrumbItem`, `Breadcrumbs`, `type BreadcrumbsProps` from `./breadcrumbs.tsx` | `{ props: { maxItems: 4 } }` (unchanged) |
| sub-nav | `SubNav` | `Underline` | `aria-label="Project sections"` | `SubNav`, `SubNavItem`, `type SubNavProps` from `./sub-nav.tsx` | `{ props: { variant: "underline", "aria-label": "Project sections" } }` (unchanged) |
| bottom-nav | `BottomNav` | `Basic` | `aria-label="Primary"` | `BellIcon`, `CalendarIcon`, `InboxIcon`, `SearchIcon` from `lucide-react`; `BottomNav`, `BottomNavItem`, `type BottomNavProps` from `./bottom-nav.tsx` | `{ props: { position: "sticky", showBelow: "always", "aria-label": "Primary" } }` (one line; Biome keeps it under the width) |
| navbar | `Navbar` | `Basic` | none | `Button` from `../button/button.tsx`; `Navbar`, `NavbarActions`, `NavbarBrand`, `NavbarItem`, `NavbarMenuToggle`, `NavbarNav`, `type NavbarProps` from `./navbar.tsx` | `{ props: { sticky: false, collapseBelow: "md" } }` (unchanged) |
| sidebar | `Sidebar` | `Basic` (keep the wrapping `<div style={{ blockSize: "28rem" }}>`; the spread goes on `<Sidebar>`) | `aria-label="Workspace"` | `BellIcon`, `CalendarIcon`, `InboxIcon`, `SearchIcon` from `lucide-react`; `Badge` from `../badge/badge.tsx`; `Sidebar`, `SidebarFooter`, `SidebarHeader`, `SidebarItem`, `type SidebarProps`, `SidebarSection`, `SidebarToggle` from `./sidebar.tsx` | `{ props: { collapsed: false, "aria-label": "Workspace" } }` |

Check each import list against the JSX you copied: it must contain exactly the components and icons the copied tree uses (`make typecheck` and Biome reject unused or missing imports).

## Cases not decided here
None: the inputs are fixed by the table.

## Tests to write first
- AC1 — after `make generate`, `jq -r '.components[] | select(.slug == "tabs" or .slug == "breadcrumbs" or .slug == "sub-nav" or .slug == "bottom-nav" or .slug == "navbar" or .slug == "sidebar") | "\(.slug) \((.playgroundJsx // "none") | split("\n")[0])"' packages/styles/manifest.generated.json` prints exactly, in manifest order: `bottom-nav <BottomNav {...props}>`, `breadcrumbs <Breadcrumbs {...props}>`, `navbar <Navbar {...props}>`, `sidebar <div style={{ blockSize: "28rem" }}>`, `sub-nav <SubNav {...props}>`, `tabs <Tabs {...props}>`; before the files exist every line ends `none`. Recorded in the report.
- AC2 — the generated suite in `packages/styles/src/manifest.test.tsx` (vitest project `styles`, from T-0360) — `make test FILTER="manifest.test --reporter=verbose" | grep -c "Tabs playground\|Breadcrumbs playground\|SubNav playground\|BottomNav playground\|Navbar playground\|Sidebar playground"` prints `12` (two passing tests per block) and `make test` passes; before the files exist it prints `0`.
- AC3 — `jq -c '.components[] | select(.slug == "tabs" or .slug == "breadcrumbs" or .slug == "sub-nav" or .slug == "bottom-nav" or .slug == "navbar" or .slug == "sidebar") | [.slug, .playground]' packages/styles/manifest.generated.json` prints exactly `["bottom-nav",{"props":{"position":"sticky","showBelow":"always","aria-label":"Primary"}}]`, `["breadcrumbs",{"props":{"maxItems":4}}]`, `["navbar",{"props":{"sticky":false,"collapseBelow":"md"}}]`, `["sidebar",{"props":{"collapsed":false,"aria-label":"Workspace"}}]`, `["sub-nav",{"props":{"variant":"underline","aria-label":"Project sections"}}]`, `["tabs",{"props":{"defaultValue":"overview"}}]`; before the change the tabs line ends `null`, bottom-nav lacks `aria-label` and sidebar's `aria-label` is `"Sidebar"`. Recorded in the report.
- AC4 — `make gallery-budget` after adding the six `lazyChunks` entries (Build notes 2) and before creating any playground file: fails with `error: lazy chunk tabs.playground was not emitted`; after all six files: exits 0.

## Provides
- Six `<slug>.playground.tsx` files, each `export function Playground(props: <Root>Props)`.
- `playgroundJsx` in the manifest for these six slugs (AC1); T-0366 relies on `breadcrumbs`, `sub-nav`, `bottom-nav`, `navbar` and `sidebar` having it.

## Relies on
- T-0360 — the `<slug>.playground.tsx` convention, `extractPlaygroundJsx(slug: string, rootName: string, source: string): string`'s accepted shape, `dialog.playground.tsx` as the pattern, and the generated `"$name playground"` suite.
- T-0361 — the composed path (`ComponentPage` renders `<slug>.playground.tsx`'s `Playground` export when `component.playgroundJsx` is set) and `GALLERY_RULES.lazyChunks` including `"dialog.playground"`, for AC4.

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

## Readiness notes
Exemplar: T-0360 (`dialog.playground.tsx`). Pre-flighted 2026-11-30 on a scratch copy of main with wave 8 (T-0353, T-0361, T-0433) applied, together with T-0362, T-0363 and T-0365: the six files and three meta edits applied as written; the AC1 and AC3 `jq` outputs (and Sidebar's second line `  <Sidebar {...props}>`) matched exactly before and after; all twelve playground tests passed, including axe for the sticky BottomNav; `make typecheck`, `make test` (143 files, 2583 tests) and `make gallery-budget` passed; Biome reported nothing on the new files. Defects fixed from the earlier draft: the examples' icons come from `lucide-react`, not `../../internal/icons.tsx` (which has no Inbox, Calendar, Search or Bell icon), so the import lines and pitfall were wrong; the browser AC4 became the `gallery-budget` lazy-chunk check; `make test` does not print block names, so AC2 uses the verbose reporter; the conditional build note on axe failures was removed (all pass). Shared files: `tools/gallery-budget.ts` is also edited by T-0363 (after `"getting-started-page",`), T-0365 (after `"theme-picker-page",`) and T-0372 (after `"dialog.playground",`); this task inserts only after `"recipe-route",`; `git merge-file` merged all four cleanly. `packages/styles/manifest.generated.json` is regenerated by T-0363 and T-0365 too; the per-component changes merged cleanly with `git merge-file`. Executor: sonnet.

## Build notes
1. Open `packages/styles/src/components/dialog/dialog.playground.tsx` (the pattern) and each source example in the table.
2. In `tools/gallery-budget.ts` `GALLERY_RULES.lazyChunks`, directly after the line `    "recipe-route",`, insert these six lines and change nothing else in the file:
   ```ts
       "tabs.playground",
       "breadcrumbs.playground",
       "sub-nav.playground",
       "bottom-nav.playground",
       "navbar.playground",
       "sidebar.playground",
   ```
   Run `make gallery-budget` and see AC4's failure.
3. For each slug: create the file per the table and run `make generate`. Meta edits: `tabs.meta.ts` gains `  playground: { props: { defaultValue: "overview" } },` on the line after `  related: ["Select"],`; in `bottom-nav.meta.ts` the playground line becomes `  playground: { props: { position: "sticky", showBelow: "always", "aria-label": "Primary" } },`; in `sidebar.meta.ts` `"aria-label": "Sidebar"` becomes `"aria-label": "Workspace"`. Breadcrumbs, SubNav and Navbar metas do not change. When `make generate` fails, its message names the shape problem; fix the playground file, never the generator.
4. BottomNav with `position: "sticky"` pins to the preview's bottom edge; that is the intended look. The copied trees are identical to the source examples apart from the moved root attributes.
5. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`, `make gallery-budget`, `make lint` (Trunk needs an unsandboxed run; when it cannot run, say so in the report). Then the AC1, AC2 and AC3 commands.
6. Contract pitfalls: realistic copy (copied from the examples); no component file edits; no new icons (the examples' icons come from `lucide-react`).
7. Commit message: `feat: composed playgrounds for six navigation components`.

## Evidence
- Built by a Sonnet builder from this specification, commit d312512, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2598 passed. `make test-react18`: 2598 passed. `make gallery-budget`: 148,302 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
