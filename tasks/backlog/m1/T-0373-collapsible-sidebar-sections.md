---
id: T-0373
title: Collapse gallery sidebar sections and remember which are open
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0040
implements: []
depends_on: [T-0353, T-0370, T-0372]
awaits: []
lanes: []
touches: [apps/gallery/src/navigation.tsx, apps/gallery/src/navigation.test.tsx, apps/gallery/src/nav-state.ts, apps/gallery/src/app.tsx, apps/gallery/src/app-nav.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0370, T-0353]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): 'collapsible sidebar sections with persisted state — the sidebar lists ~150 items today'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0353, T-0370, T-0372]
---

## Outcome
A developer sees a short sidebar of section headings, opens only the sections they use, and finds them open again on the next visit.

## Out of scope
- Search: T-0372 (it removed the sidebar filter field, so no filter interacts with collapsed sections).
- Collapsing the whole sidebar or a mobile drawer: not planned.
- Looking at the sections in a browser (rhythm, animation, forced colours): not done (the owner stopped browser checks); the CSS in Build notes step 7 is tokens only and copies the existing `.g-nav a` hover and focus rules.

## Decisions made here
- Sections, in today's order: `docs` (Docs), `explore` (Explore), `brand` (Brand book), `foundations` (Foundations), then one per entry of `CATEGORIES` that has at least one component, id = the category slug (for example `forms`, `data-display`), label = `categoryLabel(category)`.
- Stored in `localStorage` under `jp-gallery-nav-v1` as a JSON array of open section ids. With nothing stored, only `docs` is open.
- The section holding the current page is always open; navigating into a closed section opens it and stores that.
- Category headings show their item count after the label in muted tabular figures; the four page sections show none.
- Each heading is an `h2` containing the library's `CollapsibleTrigger`; links are inside `CollapsibleContent` (closed content is not rendered, so it leaves the tab order).

## Acceptance criteria
- AC1. Given empty storage and route `/docs/theming`, when `Navigation` renders, then the `Docs` toggle has `aria-expanded="true"`, the `Forms` toggle has `aria-expanded="false"` and no link named `Input` exists. Positive control: clicking `Forms` makes the `Input` link appear.
- AC2. Given empty storage and route `/docs/theming`, when the user clicks `Forms`, then `localStorage["jp-gallery-nav-v1"]` is `["docs","forms"]`; and after unmounting and rendering again, `Forms` is expanded. When the user then clicks `Forms` again, storage is `["docs"]`.
- AC3. Given storage `["docs"]` and route `/components/input`, when `Navigation` renders, then `Forms` is expanded, the `Input` link has `aria-current="page"`, and storage now contains `forms`.
- AC4. Given storage holding `not json`, or `{"a":1}`, or a `getItem` that throws, when `Navigation` renders, then it falls back to the default (only `docs` and the current page's section open) without throwing; and given a `setItem` that throws, toggling still opens and closes the section. Positive control: valid storage `["forms"]` opens `Forms` (and not `Docs`) on route `/nope`, which belongs to no section.
- AC5. Given the fixture (two `forms` components, one `actions` component) on route `/docs/theming`, when `Navigation` renders, then the level-2 heading `Forms` has `textContent` `"Forms2"`, `Actions` has `"Actions1"`, and `Docs` has `"Docs"` (page sections carry no count; the chevron has no text).

## Cases not decided here
- Unknown ids in storage (a category later removed): ignored, never shown; kept in storage until the next toggle rewrites it — acceptable, no task.
- Two tabs changing the open set: last write wins; no cross-tab sync (not planned).

## Tests to write first
All in `apps/gallery/src/navigation.test.tsx` (new), vitest project `docs`, `make test FILTER=navigation`; every test first fails on the import of `./navigation.tsx`, which does not exist (today `Navigation` lives in `app.tsx` and every section is always expanded). The file has `afterEach(() => { vi.restoreAllMocks(); });` so the `Storage.prototype` spies of AC4 do not leak (the root `restoreMocks` is not inherited by the inline vitest projects).
- AC1 — `opens only the docs section by default` — `expect(screen.getByRole("button", { name: /Docs/ })).toHaveAttribute("aria-expanded", "true")`, `expect(screen.getByRole("button", { name: /Forms/ })).toHaveAttribute("aria-expanded", "false")`, `expect(screen.queryByRole("link", { name: "Input" })).toBeNull()`; then `await userEvent.click(screen.getByRole("button", { name: /Forms/ }))` and `expect(screen.getByRole("link", { name: "Input" })).toBeInTheDocument()`.
- AC2 — `remembers a section the user opened` — `expect(JSON.parse(localStorage.getItem("jp-gallery-nav-v1") ?? "null")).toEqual(["docs", "forms"])` after the click; `unmount()`, render again, `expect(screen.getByRole("button", { name: /Forms/ })).toHaveAttribute("aria-expanded", "true")`; click again, `expect(JSON.parse(localStorage.getItem("jp-gallery-nav-v1") ?? "null")).toEqual(["docs"])`.
- AC3 — `opens the section of the current page` — `localStorage.setItem("jp-gallery-nav-v1", JSON.stringify(["docs"]))`, render with route `/components/input`; `expect(screen.getByRole("button", { name: /Forms/ })).toHaveAttribute("aria-expanded", "true")`, `expect(screen.getByRole("link", { name: "Input" })).toHaveAttribute("aria-current", "page")`, `expect(JSON.parse(localStorage.getItem("jp-gallery-nav-v1") ?? "null")).toContain("forms")`.
- AC4 — `falls back to the default when storage is unreadable` (`it.each` over storage `not json`, storage `{"a":1}`, and `vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); })`; route `/docs/theming`; Docs `aria-expanded="true"`, Forms `"false"`, no throw) and `still toggles when storage cannot be written` (`vi.spyOn(Storage.prototype, "setItem")` throwing; clicking Forms sets `aria-expanded="true"`, clicking again `"false"`); plus the positive control `opens the stored sections on a route outside every section` (storage `["forms"]`, route `/nope`: Forms `"true"`, Docs `"false"`).
- AC5 — `shows item counts on category headings only` — `expect(screen.getByRole("heading", { level: 2, name: /Forms/ }).textContent).toBe("Forms2")`, the same for `/Actions/` with `"Actions1"` and `/Docs/` with `"Docs"`.
- Existing test kept passing — `apps/gallery/src/app-nav.test.tsx` "lists the same sections and page links in the same order" asserts every page link and the `Button` link, which closed sections no longer render: it fails after the move until Build notes step 6 opens every section in it.

## Provides
- `apps/gallery/src/nav-state.ts`:
  - `export const NAV_STORAGE_KEY = "jp-gallery-nav-v1"`
  - `export const DEFAULT_OPEN_SECTIONS: readonly string[] = ["docs"]`
  - `export function loadOpenSections(): string[]` (defaults on any read or parse failure, keeps only string entries)
  - `export function saveOpenSections(ids: readonly string[]): void` (swallows storage errors, as `theme-state.tsx` does)
- `apps/gallery/src/navigation.tsx`: `export function Navigation({ route, components }: { route: string; components: ComponentSummary[] })`, moved out of `app.tsx` with `NavLink`.

## Relies on
- T-0353 — `ComponentSummary` from `apps/gallery/src/manifest-index.ts`.
- T-0370 — `DOCS_PAGES`, `EXPLORE_PAGES`, `BRAND_PAGES`, `FOUNDATION_PAGES`, `categoryLabel(category: Category): string`, `componentPath(slug: string): string` from `apps/gallery/src/site-map.ts`.
- T-0372 — the sidebar no longer has the "Filter components" field, so `Navigation` always receives every component.

## Contract
None: gallery-internal; uses public `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`.

## Measurement
- Benchmark: None: no hot path.
- First load: `make gallery-budget` must pass with `initialJs` unchanged at 160_000. Before: `make gallery-budget` printed `initial JavaScript: 148302 / 160000 bytes gzipped` on the wave-9 tree; with this task applied in pre-flight it printed `151012 / 160000` (+2_710 bytes: `Collapsible` joins the shell), so no budget change is needed and `tools/gallery-budget.ts` is not edited. Record both figures from your own run in the commit message.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
An inline `const fixture: ComponentSummary[]` in the test (`import type { ComponentSummary } from "./manifest-index.ts";`; the type is `slug`, `name`, `category`, `description`): `{ slug: "input", name: "Input", category: "forms", description: "A text field." }`, `{ slug: "select", name: "Select", category: "forms", description: "A list to pick from." }`, `{ slug: "button", name: "Button", category: "actions", description: "Starts an action." }`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 9 (T-0372, T-0434, T-0261, T-0362 to T-0365): the build notes below were applied as written; `make typecheck`, `make test` (all suites) and `make gallery-budget` passed. Exemplar: `apps/gallery/src/theme-state.tsx` (storage load and save with swallowed errors). Built in parallel with T-0410, which also edits `app.tsx` and `app-nav.test.tsx`: `git merge-file` merges `app-nav.test.tsx` cleanly; in `app.tsx` the two import edits meet in one gap and produce one conflict in the import lines; the resolved block is in Build notes step 5.

## Build notes
1. Read `apps/gallery/src/app.tsx` (`Navigation`, `NavLink`), `apps/gallery/src/theme-state.tsx` (`loadState` and the save effect: the storage error-handling pattern to copy), `packages/styles/src/components/collapsible/collapsible.tsx` and `collapsible.css`, the `.g-nav` rules in `apps/gallery/src/gallery.css` (from `.g-nav h2` at line 55 to `.g-nav a[aria-current="page"]`), and `apps/gallery/src/app-nav.test.tsx`.
2. Write `apps/gallery/src/navigation.test.tsx` first (Tests to write first). Render `<Navigation route="/docs/theming" components={fixture} />` with `render` from `@testing-library/react`; toggles are `screen.getByRole("button", { name: /Forms/ })`; clicks are `await userEvent.click(...)` with `import { userEvent } from "@testing-library/user-event";`. `tools/test-setup.ts` already clears `localStorage` after each test. Read storage as `JSON.parse(localStorage.getItem("jp-gallery-nav-v1") ?? "null")`.
3. Create `apps/gallery/src/nav-state.ts` with exactly the four exports in Provides. `loadOpenSections`: in `try`, `const saved = window.localStorage.getItem(NAV_STORAGE_KEY);` — `null` returns `[...DEFAULT_OPEN_SECTIONS]`; `const parsed: unknown = JSON.parse(saved);` — not an array returns `[...DEFAULT_OPEN_SECTIONS]`; otherwise `parsed.filter((entry): entry is string => typeof entry === "string")`; `catch` returns `[...DEFAULT_OPEN_SECTIONS]`. `saveOpenSections`: `window.localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(ids))` in `try`, empty `catch` with a comment.
4. Create `apps/gallery/src/navigation.tsx`: move `NavLink` (unchanged) and `Navigation` out of `app.tsx`. Imports: `CATEGORIES`, `Collapsible`, `CollapsibleContent`, `CollapsibleTrigger` from `@jplimack/styles`; `type ReactNode`, `useEffect`, `useState` from `react`; `type ComponentSummary` from `./manifest-index.ts`; `loadOpenSections`, `saveOpenSections` from `./nav-state.ts`; `href` from `./router.ts`; `BRAND_PAGES`, `categoryLabel`, `componentPath`, `DOCS_PAGES`, `EXPLORE_PAGES`, `FOUNDATION_PAGES`, `type SitePage` from `./site-map.ts`; `ROUTE as PICKER_ROUTE` from `./theme-picker/picker-state.ts`. Build `const sections: NavSection[]` where `interface NavSection { id: string; label: string; count?: number; contains: (route: string) => boolean; links: ReactNode }`: Docs, Brand book and Foundations contain a route when some page's `path === route`; Explore contains it when `route.startsWith(PICKER_ROUTE)`; a category contains it when some item's `componentPath(item.slug) === route`; `links` are the section's `<li>` items exactly as `Navigation` renders them today (`NavLink` for page lists and components, the plain `<a>` with `aria-current={route.startsWith(page.path) ? "page" : undefined}` for Explore); `count` is set for categories only (`items.length`). State: `const [open, setOpen] = useState(loadOpenSections);` and `const current = sections.find((section) => section.contains(route))?.id;`. Effect on `[current]`: when `current` is defined and not in `open`, `setOpen` to `[...previous, current]` and `saveOpenSections` it. `toggle(id: string, next: boolean)`: `setOpen` to `previous` plus `id` (when `next` and absent) or `previous` without `id` (when not `next`), and `saveOpenSections` the result. Markup: `<nav className="g-nav" aria-label="Gallery">{sections.map((section) => <Collapsible key={section.id} open={open.includes(section.id) || section.id === current} onOpenChange={(next) => toggle(section.id, next)} className="g-nav__section"><h2><CollapsibleTrigger className="g-nav__toggle">{section.label}{section.count === undefined ? null : <span className="g-nav__count">{section.count}</span>}</CollapsibleTrigger></h2><CollapsibleContent><ul>{section.links}</ul></CollapsibleContent></Collapsible>)}</nav>`.
5. `app.tsx`: delete `NavLink` and `Navigation`; delete `  CATEGORIES,` from the `@jplimack/styles` import (leave the import multi-line); replace the line `import type { ComponentSummary } from "./manifest-index.ts";` with `import { Navigation } from "./navigation.tsx";`; delete the whole multi-line import from `"./site-map.ts"` (eight lines, `BRAND_PAGES` to `FOUNDATION_PAGES`) (nothing else in `app.tsx` uses it). Keep `href` and `PICKER_ROUTE` imports (still used). Merge with T-0410 (parallel): if T-0410 landed first, the gap holds `import { BRAND_ROUTES } from "./pages/brand-routes.ts";`; the resolved lines are `import { Navigation } from "./navigation.tsx";` then `import { BRAND_ROUTES } from "./pages/brand-routes.ts";` then `import { routeQuery } from "./route-query.ts";`, with no `ComponentSummary` import.
6. `app-nav.test.tsx`, test "lists the same sections and page links in the same order": change line 1 to `import { CATEGORIES, ThemeProvider } from "@jplimack/styles";`; insert as the first two lines of that test, before `const nav = renderAt("/docs/getting-started");`, `const everySection = ["docs", "explore", "brand", "foundations", ...CATEGORIES];` and `window.localStorage.setItem("jp-gallery-nav-v1", JSON.stringify(everySection));`; replace `expect(headings).toContain("Data display");` with `expect(headings.some((heading) => heading?.startsWith("Data display"))).toBe(true);` (category headings now end with their count). Leave `PAGE_LINKS` alone (T-0410 edits it).
7. CSS in `gallery.css` (tokens only; gallery.css is unlayered so it wins over the library's layered `.jp-collapsible__*` rules). In the existing `.g-nav h2` rule change `margin: var(--jp-space-4) 0 var(--jp-space-1);` to `margin: var(--jp-space-2) 0 0;`. Insert directly above `.g-nav ul {`: `.g-nav__toggle { display: flex; align-items: center; gap: var(--jp-space-2); inline-size: 100%; padding: var(--jp-space-1) var(--jp-space-2); border: 0; border-radius: var(--jp-radius-sm); background: transparent; color: inherit; font: inherit; letter-spacing: inherit; text-transform: inherit; cursor: pointer; }`, `.g-nav__toggle:hover { background: var(--jp-color-bg-muted); color: var(--jp-color-fg); }`, `.g-nav__toggle:focus-visible { outline: var(--jp-ring-width) solid var(--jp-color-ring); outline-offset: var(--jp-ring-offset); }`, `.g-nav__count { margin-inline-start: auto; font-family: var(--jp-font-mono); font-variant-numeric: tabular-nums; font-weight: var(--jp-weight-medium); }`, `.g-nav .jp-collapsible__content { padding: 0; }` (one rule per block, formatted like the rest of the file). Keep the chevron the trigger renders; it sits after the count.
8. Gates: `make typecheck`, `make test`, `make gallery-budget` (record the `initial JavaScript` line), then an unsandboxed `make lint`; when that run is refused, report lint as not run. No browser check.

## Evidence
- Built by a Sonnet builder from this specification, commit 7444088, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2633 passed. `make test-react18`: 2633 passed. `make pack-check`: pass. `make test-consumers`: 3 built. `make gallery-budget`: 151,309 / 160,000 JS. `make generate-check`: pass.
