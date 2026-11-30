---
id: T-0411
title: Fill the brand book's Iconography page
kind: feature
state: done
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
touches: [apps/gallery/src/pages/brand/iconography-page.tsx, apps/gallery/src/pages/brand/iconography-page.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0403, T-0406]
profile: ""
relates_to: [T-0014]
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Iconography; data from jplimack.iconography (packages/styles/src/brand/jplimack.ts); icon set per D-005 (answered A)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0403, T-0410]
---

## Outcome
A designer or developer can see the brand's icon grid, stroke, sizes, colour rule and the full set of icons the components draw with, on one page.

## Out of scope
- Documenting lucide-react installation and usage: T-0014 (another epic); this page only names it.
- Exporting the internal icons publicly: not planned (D-005 answer A keeps them internal).
- New icons.
- Looking at the page in a browser: not done (the owner stopped browser checks); the tests below and T-0410's route harness (one `h1`, axe) cover it.

## Acceptance criteria
- AC1. Given the Iconography page with `jplimack`, when it renders, then it has `BrandSection`s in this order with these ids: `iconography-rules`, `iconography-grid`, `iconography-sizes`, `iconography-colour`, `iconography-set`.
- AC2. Given the "Icon set" section, when it renders, then it shows one tile per export of `packages/styles/src/internal/icons.tsx` whose name ends in `Icon` and whose value is a function, each tile holding one `svg` and a `code` with the name minus the `Icon` suffix (e.g. `Check`), sorted with `localeCompare`.
- AC3. Given the "Sizes" section, when it renders, then it shows the same icon at 16, 20 and 24 px, each `svg` having `width` and `height` equal to that size and a caption "16 px" / "20 px" / "24 px".
- AC4. Given the "Colour" section, when it renders, then it holds one `.jp-do-dont[data-kind="do"]` and one `[data-kind="dont"]`, each with an `example`.
- AC5. Given the finished page, when `make gallery-budget` runs, then it exits 0. The namespace import keeps every internal icon in the shared icon module, so the printed `initial JavaScript` grows by about 1 kB (pre-flight: 151280 before, 152278 after this task alone, budget 160000).

## Cases not decided here
- A new icon added to `internal/icons.tsx` later: appears automatically (AC2 derives the list); no change needed.
- Non-component exports of `icons.tsx` (`STATUS_ICONS`, the `StatusTone` type): excluded by the AC2 filter.

## Tests to write first
All in `apps/gallery/src/pages/brand/iconography-page.test.tsx` (new; vitest `docs`, `make test FILTER=iconography-page`), whose full content is in Build notes step 3. Each test renders `<ThemeEditorProvider><BrandIconographyPage brand={jplimack} /></ThemeEditorProvider>`. Before the work the page (from T-0410) has only its Rules section.
- AC1 — "orders the iconography sections" (write this one first) — asserts the `aria-labelledby` of every `section.jp-brand-section` equals `["iconography-rules", "iconography-grid", "iconography-sizes", "iconography-colour", "iconography-set"]` — fails before the work because the list is `["iconography-rules"]`.
- AC2 — "shows every internal icon by name" — computes `expected` from `import * as Icons from "@styles-src/internal/icons.tsx"` (names ending `Icon` with a function value, suffix removed, sorted with `localeCompare`; 50 names today); asserts `expected.length` is greater than 0, the `code` texts of `section[aria-labelledby="iconography-set"] .g-icon-tile` equal `expected`, and every `.g-icon-tile` holds exactly one `svg` — fails before the work because the list is `[]`.
- AC3 — "shows the icon at each size" — asserts the `[width, height]` attributes of the `svg`s in `section[aria-labelledby="iconography-sizes"]` equal `[["16", "16"], ["20", "20"], ["24", "24"]]` and its `figcaption` texts equal `["16 px", "20 px", "24 px"]` — fails before the work because both lists are `[]`.
- AC4 — "pairs a do and a don't for icon colour" — within `section[aria-labelledby="iconography-colour"]` asserts `.jp-do-dont[data-kind="do"]` count 1, `.jp-do-dont[data-kind="dont"]` count 1 and `.jp-do-dont__example` count 2 — fails before the work because the section does not exist (counts 0).
- AC5 — no new test: `make gallery-budget` exits 0 (Build notes step 6).

## Provides
- The finished `BrandIconographyPage` in `apps/gallery/src/pages/brand/iconography-page.tsx` (same export as T-0410).
- Gallery CSS classes `.g-icon-grid`, `.g-icon-grid__lines`, `.g-icon-grid__icon`, `.g-icon-sizes`, `.g-icon-label`, `.g-icon-label__icon`, `.g-icon-set`, `.g-icon-tile` in `apps/gallery/src/gallery.css`.

## Relies on
- T-0410 — `BrandIconographyPage` in `apps/gallery/src/pages/brand/iconography-page.tsx` with its `iconography-rules` `BrandSection`, and the `BRAND_ROUTES` harness in `brand-routes.test.tsx` (renders the page, one `h1`, no axe violations), which this task does not edit.
- T-0403 — `DoDont` with `kind` and `example`.
- T-0406 — `BrandSection` (`id`, `title`, `description`).

## Contract
None: gallery-internal (private app).

## Measurement
- Benchmark: None: a static page; first-load size is AC5.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`jplimack`; the internal icon module.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 10 (T-0373, T-0410, T-0435, T-0366), merged with T-0374, T-0412, T-0413 and T-0415 built in parallel: the build notes were applied as written; `make typecheck`, `make test` (all suites), `make gallery-budget` and `make lint` (after `make fmt`) passed. Before the work all four tests fail with the reasons given. This task's tests live in their own file, and its CSS goes after `.g-logo-tile__label`, a different anchor from each parallel task's, so `git merge-file` merges all five cleanly. The grid `svg` needs its own `aria-hidden="true"`: Biome's `noSvgWithoutTitle` does not look at the parent. Exemplar: `apps/gallery/src/pages/brand-pages.tsx` (brand pages built from `BrandSection` and `DoDont`).

## Build notes
1. Read `apps/gallery/src/pages/brand/iconography-page.tsx` (T-0410), `packages/styles/src/internal/icons.tsx` (each icon is 24 × 24, `strokeWidth` 2, round caps and joins, `width="1em"`, `aria-hidden`, and spreads its props last, so `width`/`height`/`className` override) and the `/* Brand book */` block of `apps/gallery/src/gallery.css`.
2. Write the test file of step 3 first and run `make -o node_modules/.install-stamp test FILTER=iconography-page`: all four tests fail.
3. Create `apps/gallery/src/pages/brand/iconography-page.test.tsx`:
   ```tsx
   import { jplimack } from "@styles-src/brand/jplimack.ts";
   import * as Icons from "@styles-src/internal/icons.tsx";
   import { render } from "@testing-library/react";
   import { describe, expect, it } from "vitest";
   import { ThemeEditorProvider } from "../../theme-state.tsx";
   import { BrandIconographyPage } from "./iconography-page.tsx";

   function renderPage(): HTMLElement {
     return render(
       <ThemeEditorProvider>
         <BrandIconographyPage brand={jplimack} />
       </ThemeEditorProvider>,
     ).container;
   }

   describe("iconography page", () => {
     it("orders the iconography sections", () => {
       const container = renderPage();
       expect(
         Array.from(container.querySelectorAll("section.jp-brand-section"), (section) =>
           section.getAttribute("aria-labelledby"),
         ),
       ).toEqual([
         "iconography-rules",
         "iconography-grid",
         "iconography-sizes",
         "iconography-colour",
         "iconography-set",
       ]);
     });

     it("shows every internal icon by name", () => {
       const expected = Object.entries(Icons)
         .filter(([name, value]) => name.endsWith("Icon") && typeof value === "function")
         .map(([name]) => name.slice(0, -"Icon".length))
         .sort((a, b) => a.localeCompare(b));
       const container = renderPage();
       expect(expected.length).toBeGreaterThan(0);
       expect(
         Array.from(
           container.querySelectorAll('section[aria-labelledby="iconography-set"] .g-icon-tile code'),
           (code) => code.textContent,
         ),
       ).toEqual(expected);
       for (const tile of container.querySelectorAll(".g-icon-tile")) {
         expect(tile.querySelectorAll("svg")).toHaveLength(1);
       }
     });

     it("shows the icon at each size", () => {
       const container = renderPage();
       const section = container.querySelector('section[aria-labelledby="iconography-sizes"]');
       expect(
         Array.from(section?.querySelectorAll("svg") ?? [], (svg) => [
           svg.getAttribute("width"),
           svg.getAttribute("height"),
         ]),
       ).toEqual([
         ["16", "16"],
         ["20", "20"],
         ["24", "24"],
       ]);
       expect(
         Array.from(section?.querySelectorAll("figcaption") ?? [], (caption) => caption.textContent),
       ).toEqual(["16 px", "20 px", "24 px"]);
     });

     it("pairs a do and a don't for icon colour", () => {
       const container = renderPage();
       const section = container.querySelector('section[aria-labelledby="iconography-colour"]');
       expect(section?.querySelectorAll('.jp-do-dont[data-kind="do"]') ?? []).toHaveLength(1);
       expect(section?.querySelectorAll('.jp-do-dont[data-kind="dont"]') ?? []).toHaveLength(1);
       expect(section?.querySelectorAll(".jp-do-dont__example") ?? []).toHaveLength(2);
     });
   });
   ```
4. Replace the whole of `apps/gallery/src/pages/brand/iconography-page.tsx` with the following. (The `ICON_SET` predicate names `typeof Icons.CheckIcon` because every icon has that type; a predicate naming `ComponentType` is not assignable to the entry type and fails typecheck. `STATUS_ICONS` is an object, so `typeof === "function"` drops it.)
   ```tsx
   import { BrandSection, DoDont } from "@jplimack/styles";
   import type { Brand } from "@jplimack/styles/brand";
   import * as Icons from "@styles-src/internal/icons.tsx";
   import { PageHeader } from "../../ui.tsx";

   const GRID_CELLS = 24;
   const ICON_SIZES_PX = [16, 20, 24] as const;

   const ICON_SET = Object.entries(Icons)
     .filter(
       (entry): entry is [string, typeof Icons.CheckIcon] =>
         entry[0].endsWith("Icon") && typeof entry[1] === "function",
     )
     .map(([name, Icon]) => ({ name: name.slice(0, -"Icon".length), Icon }))
     .sort((a, b) => a.name.localeCompare(b.name));

   export function BrandIconographyPage({ brand }: { brand: Brand }) {
     return (
       <article>
         <PageHeader
           eyebrow="Brand book"
           title="Iconography"
           lead="Line icons that take the colour and size of the text around them."
         />
         <BrandSection id="iconography-rules" title="Rules">
           <ul className="g-list">
             {brand.iconography.map((rule) => (
               <li key={rule}>{rule}</li>
             ))}
           </ul>
         </BrandSection>
         <BrandSection
           id="iconography-grid"
           title="Grid and stroke"
           description="Icons are drawn on a 24 × 24 grid with a 2 px stroke and round caps and joins."
         >
           <div className="g-icon-grid" aria-hidden="true">
             <svg className="g-icon-grid__lines" viewBox="0 0 24 24" aria-hidden="true">
               {Array.from({ length: GRID_CELLS + 1 }, (_, index) => (
                 <g key={index}>
                   <line x1={index} y1={0} x2={index} y2={GRID_CELLS} />
                   <line x1={0} y1={index} x2={GRID_CELLS} y2={index} />
                 </g>
               ))}
             </svg>
             <Icons.LayersIcon className="g-icon-grid__icon" />
           </div>
         </BrandSection>
         <BrandSection
           id="iconography-sizes"
           title="Sizes"
           description="Match the icon to the text beside it: 16 px with small text, 20 px with body text, 24 px on its own."
         >
           <div className="g-icon-sizes">
             {ICON_SIZES_PX.map((size) => (
               <figure key={size}>
                 <Icons.BellIcon width={size} height={size} />
                 <figcaption className="g-meta">{size} px</figcaption>
               </figure>
             ))}
           </div>
         </BrandSection>
         <BrandSection id="iconography-colour" title="Colour">
           <div className="g-grid-2">
             <DoDont
               kind="do"
               example={
                 <span className="g-icon-label" data-tone="danger">
                   <Icons.TrashIcon /> Delete project
                 </span>
               }
             >
               Colour an icon and its label together.
             </DoDont>
             <DoDont
               kind="dont"
               example={
                 <span className="g-icon-label">
                   <Icons.TrashIcon className="g-icon-label__icon" data-tone="danger" /> Delete project
                 </span>
               }
             >
               Don't colour an icon on its own: the colour then means nothing to someone who cannot see
               it.
             </DoDont>
           </div>
         </BrandSection>
         <BrandSection
           id="iconography-set"
           title="Icon set"
           description="The icons the components draw with. For icons in your app, use lucide-react: it is drawn on the same grid and stroke."
         >
           <ul className="g-icon-set">
             {ICON_SET.map(({ name, Icon }) => (
               <li key={name} className="g-icon-tile">
                 <Icon width={24} height={24} />
                 <code>{name}</code>
               </li>
             ))}
           </ul>
         </BrandSection>
       </article>
     );
   }
   ```
5. CSS: in `apps/gallery/src/gallery.css`, insert the following directly after the `.g-logo-tile__label { … }` rule (the one ending `text-transform: capitalize;`) and before `.g-chip {`, leaving one blank line on each side. Parallel tasks insert after other rules (T-0412 after `.g-content .g-ramp h3`, T-0413 after `.g-scale-sample`, T-0415 after `.g-principle`, T-0374 at the end of the file); do not move or reorder anything else.
   ```css
   .g-icon-grid {
     position: relative;
     inline-size: 12rem;
     aspect-ratio: 1;
     color: var(--jp-color-fg);
   }

   .g-icon-grid__lines {
     position: absolute;
     inset: 0;
     inline-size: 100%;
     block-size: 100%;
     stroke: var(--jp-color-border);
     stroke-width: 1;
   }

   .g-icon-grid__lines line {
     vector-effect: non-scaling-stroke;
   }

   .g-icon-grid__icon {
     position: absolute;
     inset: 0;
     inline-size: 100%;
     block-size: 100%;
   }

   .g-icon-sizes {
     display: flex;
     flex-wrap: wrap;
     align-items: end;
     gap: var(--jp-space-8);
   }

   .g-icon-sizes figure {
     display: grid;
     justify-items: center;
     gap: var(--jp-space-2);
     margin: 0;
   }

   .g-icon-label {
     display: inline-flex;
     align-items: center;
     gap: var(--jp-space-2);
     color: var(--jp-color-fg);
     font-weight: var(--jp-weight-label);
   }

   .g-icon-label[data-tone="danger"],
   .g-icon-label__icon[data-tone="danger"] {
     color: var(--jp-color-danger);
   }

   .g-icon-set {
     display: grid;
     grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr));
     gap: var(--jp-space-2);
     margin: 0;
     padding: 0;
     list-style: none;
   }

   .g-icon-tile {
     display: grid;
     justify-items: center;
     gap: var(--jp-space-2);
     padding: var(--jp-space-4) var(--jp-space-2);
     border: var(--jp-border-width) solid var(--jp-color-border);
     border-radius: var(--jp-radius-md);
     color: var(--jp-color-fg);
   }

   .g-icon-tile code {
     color: var(--jp-color-fg-muted);
     font-size: var(--jp-text-xs);
   }
   ```
6. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-budget` (it builds the gallery first). Then ask for an unsandboxed run of `make fmt` followed by `make lint` (Trunk's cache is outside the sandbox); if it is refused, report lint as not run. No browser check.

## Evidence
- Built by a Haiku builder from this specification, commit 85fc96e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2660 passed. `make test-react18`: 2660 passed. `make gallery-budget`: 153,239 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
