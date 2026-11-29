---
id: T-0263
title: Mirror directional chevrons in right-to-left layout
kind: bug
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: T-0024
implements: []
depends_on: [T-0013]
awaits: []
lanes: []
touches: [packages/styles/src/rtl-icons.test.ts, packages/styles/src/components/pagination/pagination.css, packages/styles/src/components/breadcrumbs/breadcrumbs.css, packages/styles/src/components/breadcrumbs/breadcrumbs.tsx, packages/styles/src/components/sidebar/sidebar.css]
reuses: []
profile: ""
relates_to: [T-0013, T-0262, T-0265]
derived_from: "E-003 proven-when: right-to-left; grooming audit 2026-11-29: menu, calendar, carousel, lightbox and tree mirror their chevrons in RTL; pagination, breadcrumbs and sidebar do not"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
In a right-to-left layout, every library chevron that points "back", "forward" or "next level" points the mirrored way.

## Out of scope
- Chevrons inside examples (`*.examples.tsx`) or apps: their authors' choice.
- Up/down chevrons (sort indicators, select and accordion icons): not directional in the inline axis.
- Carousel and Lightbox, Calendar, Menu, Tree: already mirror (`carousel.css:45`, `lightbox.css:75`, `menu.css:93`, `tree.css:76` with `:dir(rtl)`; `calendar.css:84` with `[dir="rtl"]`).
- DataTable's pager: T-0013 replaces it with `Pagination`, which this task mirrors; DataTable then imports no horizontal chevron.
- Sidebar's `ChevronDownIcon` (section disclosure): vertical, not mirrored.
- Physical CSS properties — T-0262; Carousel scrolling direction — T-0264.

## Acceptance criteria
- AC1. Given every component folder, when a non-example, non-test `.tsx` file in it mentions `ChevronLeftIcon`, `ChevronRightIcon`, `ChevronsLeftIcon`, `ChevronsRightIcon` or `ArrowRightIcon`, then that folder's `<slug>.css` matches `RTL_RULE` (`:dir(rtl)` or `[dir="rtl"]`). Positive control: the same function over the fixture `{ "x/x.tsx": "import { ChevronRightIcon }", "x/x.css": ".x {}" }` returns `["x"]`.
- AC2. Given `pagination.css`, `breadcrumbs.css` and `sidebar.css`, when they are read, then they contain, respectively, the rules `.jp-pagination__control:dir(rtl) svg { scale: -1 1; }`, `.jp-breadcrumbs__separator:dir(rtl) > svg { scale: -1 1; }` and `.jp-sidebar__toggle:dir(rtl) svg { scale: -1 1; }`.
- AC3. Given the regenerated manifest, when the `Breadcrumbs` part's `separator` prop doc is read, then its description ends with "An SVG separator is mirrored in right-to-left layouts."

## Cases not decided here
- A custom Breadcrumbs `separator` that is text ("/", "›"): not mirrored (the rule targets `svg` only); "›" in RTL text may already be mirrored by the browser's bidi mirroring for paired glyphs — not decided here, T-0265 looks.
- A new component that uses one of these icons: AC1 makes it add a `:dir(rtl)` rule.

## Tests to write first
- AC1 — "mirrors directional icons in right-to-left layout" — `packages/styles/src/rtl-icons.test.ts` (new), project `styles` — `expect(foldersMissingRtlRule(sources)).toEqual([])` and `expect(foldersMissingRtlRule(FIXTURE)).toEqual(["x"])` — fails until implemented with `["breadcrumbs", "pagination", "sidebar"]` (after T-0013; before T-0013 `data-table` would also appear, which is why the edge to T-0013 is needed).
- AC2 — "mirrors each chevron with the scoped rule" — same file — for each of the three `[file, rule]` pairs in AC2, `expect(sources[file]?.replace(/\s+/g, " ")).toContain(rule)` — fails until implemented because none of the three rules exists.
- AC3 — "documents that the SVG separator is mirrored" — same file — imports `../manifest.generated.json` with `{ type: "json" }` and asserts `expect(separator?.description).toMatch(/An SVG separator is mirrored in right-to-left layouts\.$/)`, where `separator` is the `separator` prop of the part named `Breadcrumbs` of the component with slug `breadcrumbs` — fails until implemented because the description is "What is drawn between items. It is hidden from assistive technology."

## Provides
- `packages/styles/src/rtl-icons.test.ts` with module-private `DIRECTIONAL_ICON = /\b(?:ChevronLeftIcon|ChevronRightIcon|ChevronsLeftIcon|ChevronsRightIcon|ArrowRightIcon)\b/`, `RTL_RULE = /:dir\(rtl\)|\[dir="rtl"\]/` and `foldersMissingRtlRule(sources: Record<string, string>): string[]` (keys are `<slug>/<file>` paths, values file contents; returns sorted slugs).
- Mirrored chevrons in Pagination, Breadcrumbs and the SidebarToggle in right-to-left layouts (AC2); DataTable inherits Pagination's after T-0013.

## Relies on
- T-0013 — DataTable pages with `Pagination`: `data-table.tsx` no longer imports `ChevronLeftIcon`/`ChevronRightIcon` and the class `jp-data-table__page-buttons` is removed. Not yet a dependency: the edge `T-0263 → T-0013` was proposed in the 2026-11-29 fix pass. Without it AC1 also reports `data-table`.
- Reads sources with `import.meta.glob(["./components/*/*.tsx", "./components/*/*.css"], { query: "?raw", import: "default", eager: true })`.

## Contract
None: no prop, class, token or CSS variable changes; the Breadcrumbs `separator` JSDoc gains one sentence. Visual change in right-to-left layouts only.

## Measurement
- Benchmark: None: three one-line rules; `make pack-check` runs as the size gate (40 kB gzip, AGENTS.md).
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline `FIXTURE` record in the test (AC1 positive control), exactly `{ "x/x.tsx": "import { ChevronRightIcon }", "x/x.css": ".x {}" }`.

## Readiness
All Definition of Ready items hold once the edge to T-0013 is added (see Relies on). Exemplar: none finished of the same shape (T-0262 is a sibling raw-CSS guard, not yet built); the glob copies `packages/styles/src/manifest.test.tsx`.

## Build notes
1. Read `components/carousel/carousel.css` lines 45-47 (the pattern: `.jp-carousel__nav:dir(rtl) > svg { scale: -1 1; }`), `pagination/pagination.tsx` (`control()` renders the chevron as the child of a Button with class `jp-pagination__control`), `breadcrumbs/breadcrumbs.tsx` (separator inside `span.jp-breadcrumbs__separator`), `sidebar/sidebar.tsx` around line 215 (`SidebarToggle`: an IconButton with class `jp-sidebar__toggle` showing `ChevronsLeftIcon` or `ChevronsRightIcon`).
2. Write the test first:
   ```ts
   const sources: Record<string, string> = Object.fromEntries(
     Object.entries(
       import.meta.glob<string>(["./components/*/*.tsx", "./components/*/*.css"], {
         query: "?raw",
         import: "default",
         eager: true,
       }),
     )
       .filter(([path]) => !path.endsWith(".examples.tsx") && !path.endsWith(".test.tsx"))
       .map(([path, text]) => [path.replace("./components/", ""), text]),
   );
   ```
   `foldersMissingRtlRule(sources)`: for each key ending in `.tsx` whose value matches `DIRECTIONAL_ICON`, take the slug before the `/`; keep it when `sources[`${slug}/${slug}.css`]` is absent or does not match `RTL_RULE`; return the unique slugs sorted. AC2's file keys are `pagination/pagination.css`, `breadcrumbs/breadcrumbs.css`, `sidebar/sidebar.css`. Run `make test FILTER=rtl-icons` and see the failures listed in Tests to write first.
3. Add each rule after the last existing rule for the same class in its file (pagination after `.jp-pagination .jp-pagination__control`, breadcrumbs after `.jp-breadcrumbs__separator`, sidebar after the last `.jp-sidebar__toggle` rule), written over three lines as Biome formats CSS:
   - `pagination.css`: `.jp-pagination__control:dir(rtl) svg { scale: -1 1; }`
   - `breadcrumbs.css`: `.jp-breadcrumbs__separator:dir(rtl) > svg { scale: -1 1; }`
   - `sidebar.css`: `.jp-sidebar__toggle:dir(rtl) svg { scale: -1 1; }`
4. In `breadcrumbs.tsx`, change the `separator` JSDoc's first line to "What is drawn between items. It is hidden from assistive technology. An SVG separator is mirrored in right-to-left layouts." (keep `@default <ChevronRightIcon />` on its own line), then `make generate`.
5. Browser check: `make gallery`, once with the top-bar theme toggle on light and once on dark, on http://localhost:5173/#/components/pagination, `#/components/breadcrumbs` and `#/components/sidebar`. Left to right: Previous points left, Next right, breadcrumb chevrons right, the expanded sidebar toggle's double chevron left — as before. Then in DevTools set `dir="rtl"` on each example's `.g-preview` element: Previous points right, Next left, First/Last double chevrons outward (right/left), breadcrumb chevrons left, the expanded sidebar toggle's double chevron right.
6. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`.
