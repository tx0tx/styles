---
id: T-0411
title: Fill the brand book's Iconography page
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0410, T-0403]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/iconography-page.tsx, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0403, T-0406]
profile: ""
relates_to: [T-0014]
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Iconography; data from jplimack.iconography (packages/styles/src/brand/jplimack.ts); icon set per D-005 (answered A)"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A designer or developer can see the brand's icon grid, stroke, sizes, colour rule and the full set of icons the components draw with, on one page.

## Out of scope
- Documenting lucide-react installation and usage: T-0014 (another epic); this page only names it.
- Exporting the internal icons publicly: not planned (D-005 answer A keeps them internal).
- New icons.

## Acceptance criteria
- AC1. Given the Iconography page with `jplimack`, when it renders, then it has `BrandSection`s in this order with these ids: `iconography-rules`, `iconography-grid`, `iconography-sizes`, `iconography-colour`, `iconography-set`.
- AC2. Given the "Icon set" section, when it renders, then it shows one tile per export of `packages/styles/src/internal/icons.tsx` whose name ends in `Icon` and whose value is a function, each tile holding an `svg` and a `code` with the name minus the `Icon` suffix (e.g. `Check`), sorted alphabetically.
- AC3. Given the "Sizes" section, when it renders, then it shows the same icon at 16, 20 and 24 px, each `svg` having `width` and `height` equal to that size and a visible label "16 px" / "20 px" / "24 px".
- AC4. Given the "Colour" section, when it renders, then it holds one `.jp-do-dont[data-kind="do"]` and one `[data-kind="dont"]`, each with an `example`.
- AC5. Given `make gallery`, when `#/brand/iconography` is viewed in light and in dark, then the 24-cell grid lines sit behind the enlarged icon and the icon strokes land on whole cells, the icon set grid wraps evenly at Phone width, and nothing uses a gradient (Build notes 8 lists what is seen in each scheme).

## Cases not decided here
- A new icon added to `internal/icons.tsx` later: appears automatically (AC2 derives the list); no change needed.
- Non-component exports of `icons.tsx` (`STATUS_ICONS`, the `StatusTone` type): excluded by the AC2 filter.

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (vitest `docs`), in a new `describe("iconography page")` that renders `<ThemeEditorProvider><BrandIconographyPage brand={jplimack} /></ThemeEditorProvider>` (import the page from `./brand/iconography-page.tsx`).
- AC1 — "orders the iconography sections" (write this one first) — asserts `Array.from(container.querySelectorAll("section.jp-brand-section"), (section) => section.getAttribute("aria-labelledby"))` equals `["iconography-rules", "iconography-grid", "iconography-sizes", "iconography-colour", "iconography-set"]` — fails before the work because T-0410's page has only `["iconography-rules"]`.
- AC2 — "shows every internal icon by name" — computes `expected` in the test with `import * as Icons from "@styles-src/internal/icons.tsx"` as `Object.entries(Icons).filter(([name, value]) => name.endsWith("Icon") && typeof value === "function").map(([name]) => name.slice(0, -"Icon".length)).sort((a, b) => a.localeCompare(b))`; asserts `expected.length` is greater than 0, `Array.from(container.querySelectorAll('section[aria-labelledby="iconography-set"] .g-icon-tile code'), (code) => code.textContent)` equals `expected`, and every `.g-icon-tile` holds one `svg` — fails before the work because there is no icon set section (the list is `[]`).
- AC3 — "shows the icon at each size" — asserts `Array.from(container.querySelectorAll('section[aria-labelledby="iconography-sizes"] svg'), (svg) => [svg.getAttribute("width"), svg.getAttribute("height")])` equals `[["16", "16"], ["20", "20"], ["24", "24"]]` and the section's `figcaption` texts equal `["16 px", "20 px", "24 px"]` — fails before the work because there is no sizes section (both lists are `[]`).
- AC4 — "pairs a do and a don't for icon colour" — within `section[aria-labelledby="iconography-colour"]` asserts `.jp-do-dont[data-kind="do"]` count 1, `.jp-do-dont[data-kind="dont"]` count 1 and `.jp-do-dont__example` count 2 — fails before the work because the section does not exist (counts 0).
- AC5 — browser check (Build notes 8), recorded in the report with what was seen in light and in dark.

## Provides
- The finished `BrandIconographyPage` in `apps/gallery/src/pages/brand/iconography-page.tsx` (same export as T-0410).
- Gallery CSS classes `.g-icon-grid`, `.g-icon-grid__lines`, `.g-icon-grid__icon`, `.g-icon-sizes`, `.g-icon-set`, `.g-icon-tile` in `apps/gallery/src/gallery.css`.

## Relies on
- T-0410 — `BrandIconographyPage` file with its `iconography-rules` `BrandSection`, and the `BRAND_ROUTES` harness in `brand-routes.test.tsx`.
- T-0403 — `DoDont` with `kind` and `example`.
- T-0406 — `BrandSection` (`id`, `title`, `description`).

## Contract
None: gallery-internal (private app).

## Measurement
- Benchmark: None: a static page.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`jplimack`; the internal icon module.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/pages/brand/iconography-page.tsx` (T-0410), `packages/styles/src/internal/icons.tsx` (each icon is a 24×24, `stroke-width` 2, round caps/joins, `width="1em"`, `aria-hidden` component), `apps/gallery/src/gallery.css` (`.g-grid-2`, `.g-list`, `.g-meta`).
2. Imports: `import { BrandSection, DoDont } from "@jplimack/styles";`, `import type { Brand } from "@jplimack/styles/brand";`, `import * as Icons from "@styles-src/internal/icons.tsx";` (the only import of that module; the JSX below uses `Icons.BellIcon`, `Icons.LayersIcon` and `Icons.TrashIcon`), `import { PageHeader } from "../../ui.tsx";`.
3. Constants: `const GRID_CELLS = 24;` `const ICON_SIZES_PX = [16, 20, 24] as const;` and
   ```ts
   const ICON_SET = Object.entries(Icons)
     .filter(
       (entry): entry is [string, typeof Icons.CheckIcon] =>
         entry[0].endsWith("Icon") && typeof entry[1] === "function",
     )
     .map(([name, Icon]) => ({ name: name.slice(0, -"Icon".length), Icon }))
     .sort((a, b) => a.name.localeCompare(b.name));
   ```
   (Every icon has the same type as `Icons.CheckIcon`, so the predicate narrows to it; a predicate naming `ComponentType` would not be assignable to the entry type and fails typecheck.)
4. Sections after Rules:
   - `iconography-grid`, title "Grid and stroke", description "Icons are drawn on a 24 × 24 grid with a 2 px stroke and round caps and joins." Content: `<div className="g-icon-grid" aria-hidden="true"><svg className="g-icon-grid__lines" viewBox="0 0 24 24">{Array.from({ length: GRID_CELLS + 1 }, (_, index) => (<g key={index}><line x1={index} y1={0} x2={index} y2={GRID_CELLS} /><line x1={0} y1={index} x2={GRID_CELLS} y2={index} /></g>))}</svg><Icons.LayersIcon className="g-icon-grid__icon" /></div>`.
   - `iconography-sizes`, title "Sizes", description "Match the icon to the text beside it: 16 px with small text, 20 px with body text, 24 px on its own." Content: `<div className="g-icon-sizes">` holding `{ICON_SIZES_PX.map((size) => (<figure key={size}><Icons.BellIcon width={size} height={size} /><figcaption className="g-meta">{size} px</figcaption></figure>))}`.
   - `iconography-colour`, title "Colour", `<div className="g-grid-2">` with `<DoDont kind="do" example={<span className="g-icon-label" data-tone="danger"><Icons.TrashIcon /> Delete project</span>}>Colour an icon and its label together.</DoDont>` and `<DoDont kind="dont" example={<span className="g-icon-label"><Icons.TrashIcon className="g-icon-label__icon" data-tone="danger" /> Delete project</span>}>Don't colour an icon on its own: the colour then means nothing to someone who cannot see it.</DoDont>`.
   - `iconography-set`, title "Icon set", description "The icons the components draw with. For icons in your app, use lucide-react: it is drawn on the same grid and stroke." Content: `<ul className="g-icon-set">{ICON_SET.map(({ name, Icon }) => <li key={name} className="g-icon-tile"><Icon width={24} height={24} /><code>{name}</code></li>)}</ul>`.
5. CSS (append under `/* Brand book */` in gallery.css; tokens only, no gradients):
   - `.g-icon-grid { position: relative; inline-size: 12rem; aspect-ratio: 1; color: var(--jp-color-fg); }`
   - `.g-icon-grid__lines { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; stroke: var(--jp-color-border); stroke-width: 1; vector-effect: non-scaling-stroke; }` and `.g-icon-grid__lines line { vector-effect: non-scaling-stroke; }`
   - `.g-icon-grid__icon { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }`
   - `.g-icon-sizes { display: flex; flex-wrap: wrap; align-items: end; gap: var(--jp-space-8); }` with `.g-icon-sizes figure { display: grid; justify-items: center; gap: var(--jp-space-2); margin: 0; }`
   - `.g-icon-label { display: inline-flex; align-items: center; gap: var(--jp-space-2); color: var(--jp-color-fg); font-weight: var(--jp-weight-label); }`, `.g-icon-label[data-tone="danger"], .g-icon-label__icon[data-tone="danger"] { color: var(--jp-color-danger); }`
   - `.g-icon-set { display: grid; grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr)); gap: var(--jp-space-2); margin: 0; padding: 0; list-style: none; }`, `.g-icon-tile { display: grid; justify-items: center; gap: var(--jp-space-2); padding: var(--jp-space-4) var(--jp-space-2); border: var(--jp-border-width) solid var(--jp-color-border); border-radius: var(--jp-radius-md); color: var(--jp-color-fg); }`, `.g-icon-tile code { font-size: var(--jp-text-xs); color: var(--jp-color-fg-muted); }`
6. Tests: as in "Tests to write first".
7. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-build`. Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
8. Browser check: `make gallery`, open http://localhost:5173/#/brand/iconography and switch the scheme with the `ThemeToggle` in the gallery header. Light: in "Grid and stroke" (`.g-icon-grid`) thin warm-grey grid lines sit behind a large near-black Layers icon whose strokes run along whole cells; the "Icon set" tiles show each icon in ink with its name in muted ink. Dark: the same grid lines stay visible but subtle on the dark page, the icon and tile icons are off-white. In "Colour", the Do example's icon and "Delete project" label are both red, and the Don't example's icon alone is red, in the light-scheme red (`#c52b30`) in light and the dark-scheme red (`#e9504d`) in dark. With the DevTools device toolbar at 375 px wide, the icon set wraps into even columns. No gradient anywhere in either scheme.
9. Pitfall: `Object.entries` on a module namespace includes `STATUS_ICONS` (an object, filtered out by `typeof === "function"`).
