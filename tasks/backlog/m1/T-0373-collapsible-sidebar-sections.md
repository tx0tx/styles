---
id: T-0373
title: Collapse gallery sidebar sections and remember which are open
kind: feature
state: draft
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
touches: [apps/gallery/src/navigation.tsx, apps/gallery/src/navigation.test.tsx, apps/gallery/src/nav-state.ts, apps/gallery/src/app.tsx, apps/gallery/src/gallery.css, tools/gallery-budget.ts]
reuses: [T-0370, T-0353]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): 'collapsible sidebar sections with persisted state — the sidebar lists ~150 items today'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A developer sees a short sidebar of section headings, opens only the sections they use, and finds them open again on the next visit.

## Out of scope
- Search: T-0372 (it removed the sidebar filter field, so no filter interacts with collapsed sections).
- Collapsing the whole sidebar or a mobile drawer: not planned.

## Decisions made here
- Sections, in today's order: `docs` (Docs), `explore` (Explore), `brand` (Brand book), `foundations` (Foundations), then one per component category with items, id = the category (`forms`, `data-display`, …), label = `categoryLabel(category)`.
- Stored in `localStorage` under `jp-gallery-nav-v1` as a JSON array of open section ids. With nothing stored, only `docs` is open.
- The section holding the current page is always open; navigating into a closed section opens it and stores that.
- Category headings show their item count after the label in muted tabular figures; the four page sections show none.
- Each heading is an `h2` containing the library's `CollapsibleTrigger`; links are inside `CollapsibleContent` (closed content is not rendered, so it leaves the tab order).

## Acceptance criteria
- AC1. Given empty storage and route `/docs/theming`, when `Navigation` renders, then the `Docs` toggle has `aria-expanded="true"`, the `Forms` toggle has `aria-expanded="false"` and no link named `Input` exists. Positive control: clicking `Forms` makes the `Input` link appear.
- AC2. Given empty storage and route `/docs/theming`, when the user clicks `Forms`, then `localStorage["jp-gallery-nav-v1"]` is `["docs","forms"]`; and after unmounting and rendering again, `Forms` is expanded. When the user then clicks `Forms` again, storage is `["docs"]`.
- AC3. Given storage `["docs"]` and route `/components/input`, when `Navigation` renders, then `Forms` is expanded, the `Input` link has `aria-current="page"`, and storage now contains `forms`.
- AC4. Given storage holding `not json`, or `{"a":1}`, or a `getItem` that throws, when `Navigation` renders, then it falls back to the default (only `docs` and the current page's section open) without throwing; and given a `setItem` that throws, toggling still opens and closes the section. Positive control: valid storage `["forms"]` opens `Forms` (and not `Docs`) on route `/nope`, which belongs to no section.
- AC5. Given the dev gallery at http://localhost:5173/#/docs/getting-started, 1280 × 900 px, in light and in dark, when the `Forms` and `Overlays` sections of `nav.g-nav` are opened and the page is reloaded, then both are still open; the section headings keep today's uppercase muted label style with a chevron that points down when closed and rotates when open; hovering a heading shows the same `--jp-color-bg-muted` fill as hovering a nav link, and Tab focus shows the `--jp-color-ring` focus ring; colours follow the scheme (light: paper background, muted ink headings; dark: dark background, light muted headings); with every category closed the whole sidebar fits in the 900 px tall viewport without scrolling.

## Cases not decided here
- Unknown ids in storage (a category later removed): ignored, never shown; kept in storage until the next toggle rewrites it — acceptable, no task.
- Two tabs changing the open set: last write wins; no cross-tab sync (not planned).

## Tests to write first
All in `apps/gallery/src/navigation.test.tsx`, vitest project `docs`, `make test FILTER=navigation`; every test first fails on the import of `./navigation.tsx`, which does not exist (today `Navigation` lives in `app.tsx` and every section is always expanded).
- AC1 — `opens only the docs section by default` — `expect(screen.getByRole("button", { name: /Docs/ })).toHaveAttribute("aria-expanded", "true")`, `expect(screen.getByRole("button", { name: /Forms/ })).toHaveAttribute("aria-expanded", "false")`, `expect(screen.queryByRole("link", { name: "Input" })).toBeNull()`; then `await userEvent.click(screen.getByRole("button", { name: /Forms/ }))` and `expect(screen.getByRole("link", { name: "Input" })).toBeInTheDocument()`.
- AC2 — `remembers a section the user opened` — `expect(JSON.parse(localStorage.getItem("jp-gallery-nav-v1") ?? "null")).toEqual(["docs", "forms"])` after the click; `unmount()`, render again, `expect(screen.getByRole("button", { name: /Forms/ })).toHaveAttribute("aria-expanded", "true")`; click again, `expect(JSON.parse(localStorage.getItem("jp-gallery-nav-v1") ?? "null")).toEqual(["docs"])`.
- AC3 — `opens the section of the current page` — `localStorage.setItem("jp-gallery-nav-v1", JSON.stringify(["docs"]))`, render with route `/components/input`; `expect(screen.getByRole("button", { name: /Forms/ })).toHaveAttribute("aria-expanded", "true")`, `expect(screen.getByRole("link", { name: "Input" })).toHaveAttribute("aria-current", "page")`, `expect(JSON.parse(localStorage.getItem("jp-gallery-nav-v1") ?? "null")).toContain("forms")`.
- AC4 — `falls back to the default when storage is unreadable` (`it.each` over storage `not json`, storage `{"a":1}`, and `vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); })`; route `/docs/theming`; Docs `aria-expanded="true"`, Forms `"false"`, no throw) and `still toggles when storage cannot be written` (`vi.spyOn(Storage.prototype, "setItem")` throwing; clicking Forms sets `aria-expanded="true"`, clicking again `"false"`); plus the positive control `opens the stored sections on a route outside every section` (storage `["forms"]`, route `/nope`: Forms `"true"`, Docs `"false"`).
- AC5 — browser check, recorded in the report.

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
- First load: `make gallery-budget` must pass; `Collapsible` joins the shell. Run `make gallery-budget` before any edit and record the printed `initial JavaScript` figure (the before). Expected growth is under 10_000 bytes: when the check fails by up to 10_000 bytes, raise `initialJs` once by the ratchet rule (T-0350) and record both figures in the commit message; when it fails by more, stop and report the figures.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
An inline `ComponentSummary[]` in the test with at least `Input` (forms), `Select` (forms) and `Button` (actions).

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `apps/gallery/src/app.tsx` (`Navigation`, `NavLink`), `apps/gallery/src/theme-state.tsx` (`loadState` and the save effect: the storage error-handling pattern to copy), `packages/styles/src/components/collapsible/collapsible.tsx` and `collapsible.css`, and the `.g-nav` rules in `apps/gallery/src/gallery.css` (lines 55-95).
2. Write the tests first. Render `<Navigation route="/docs/theming" components={fixture} />` with `@testing-library/react`; toggles are `getByRole("button", { name: /Forms/ })`; use `userEvent` (named import from `@testing-library/user-event`). `tools/test-setup.ts` already clears `localStorage` after each test.
3. State: `const [open, setOpen] = useState(loadOpenSections)`; derive `current` = the id of the section containing `route` (page lists by exact path, explore by `route.startsWith(PICKER_ROUTE)`, components by `componentPath(slug) === route`); an effect on `[current]` adds it to `open` if missing and saves. A section renders open when `open.includes(id) || id === current`. Toggling writes the new array (keep insertion order, no duplicates) and saves.
4. Markup per section: `<Collapsible key={id} open={isOpen} onOpenChange={(next) => toggle(id, next)} className="g-nav__section"><h2><CollapsibleTrigger className="g-nav__toggle">{label}{count}</CollapsibleTrigger></h2><CollapsibleContent><ul>{links}</ul></CollapsibleContent></Collapsible>`, where `links` is the section's `<li>` items exactly as `Navigation` renders them today (`NavLink` for page lists and components, the picker link with `route.startsWith(PICKER_ROUTE)` for Explore) where `count` is `<span className="g-nav__count">{items.length}</span>` for categories only.
5. CSS (tokens only, gallery.css is unlayered so it wins over the library's layered `.jp-collapsible__trigger`): `.g-nav h2 { margin: var(--jp-space-2) 0 0; }`; `.g-nav__toggle { display: flex; align-items: center; gap: var(--jp-space-2); inline-size: 100%; padding: var(--jp-space-1) var(--jp-space-2); border: 0; border-radius: var(--jp-radius-sm); background: transparent; color: inherit; font: inherit; letter-spacing: inherit; text-transform: inherit; cursor: pointer; }`; `.g-nav__toggle:hover { background: var(--jp-color-bg-muted); color: var(--jp-color-fg); }`; `.g-nav__toggle:focus-visible { outline: var(--jp-ring-width) solid var(--jp-color-ring); outline-offset: var(--jp-ring-offset); }`; `.g-nav__count { margin-inline-start: auto; font-family: var(--jp-font-mono); font-variant-numeric: tabular-nums; font-weight: var(--jp-weight-medium); }`. Keep the chevron the trigger renders; it sits after the count.
6. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so); then AC5 at http://localhost:5173 in light and dark. Look at: heading rhythm with all closed, the open/close animation, the active link inside a forced-open section, forced colours (Windows high contrast emulation in DevTools: the focus ring must still show).
