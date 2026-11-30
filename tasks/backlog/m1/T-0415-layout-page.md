---
id: T-0415
title: Add the brand book's Layout and spacing page
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0410, T-0414]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/layout-page.tsx, apps/gallery/src/pages/brand/layout-page.test.tsx, apps/gallery/src/site-map.ts, apps/gallery/src/pages/brand-routes.ts, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/app.test.tsx, apps/gallery/src/app-nav.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Layout and spacing; data from jplimack.layout (T-0414) and SPACE_STEPS, SCALARS, BREAKPOINTS in packages/styles/src/tokens/definitions.ts"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0410, T-0414]
---

## Outcome
A designer or developer can read the brand's layout rules next to the spacing scale, radii, container widths and breakpoints they apply to.

## Out of scope
- Changing any token value.
- The Tokens foundation page (`apps/gallery/src/pages/tokens-page.tsx`), which lists every token generically; this page shows the layout subset visually.
- Looking at the page in a browser: not done (the owner stopped browser checks); the tests below and T-0410's route harness (one `h1`, axe) cover it.

## Acceptance criteria
- AC1. Given `BRAND_PAGES` and `BRAND_ROUTES`, when they are read, then `{ path: "/brand/layout", label: "Layout and spacing", description: "The spacing scale, radii, container widths and breakpoints." }` comes right after Motion and has a loader, the T-0410 harness renders it (one h1, no axe violations), the sidebar lists "Layout and spacing" after "Motion", and `App` at `#/brand/layout` shows the level-1 heading "Layout and spacing".
- AC2. Given the page with `jplimack`, when it renders, then it has `BrandSection`s with ids `layout-rules`, `layout-spacing`, `layout-radius`, `layout-containers`, in that order, and `layout-rules` lists the three `jplimack.layout` rules.
- AC3. Given the "Spacing" section, when it renders, then its table has one row per `SPACE_STEPS` entry (16), each naming `--jp-space-<step>` with `.` written as `-` (e.g. `--jp-space-1-5`), its rem value (`step × SPACE_UNIT_REM`, e.g. `0.375rem`) and px value (rem × 16, e.g. `6px`), and a `.g-space-bar` whose inline custom property `--g-space-bar` is `var(--jp-space-<step>)` (the CSS sets `inline-size` from it).
- AC4. Given the "Radius" and "Containers and breakpoints" sections, when they render, then there is one `.g-radius-sample` per `SCALARS` key starting `radius-`, in `SCALARS` order (7 today: `radius-sm`, `-md`, `-lg`, `-xl`, `-full`, `radius-button`, `radius-badge`), each with the inline custom property `--g-radius-sample: var(--jp-<key>)` (the CSS sets `border-radius` from it), one row per key starting `container-` (4), and one row per `BREAKPOINTS` entry (4).
- AC5. Given a brand without `layout` (and again given `layout: []`), when the page renders, then there is no `layout-rules` section. Positive control: with `jplimack` (AC2) the same query finds it.

## Cases not decided here
- `layout: []`: treated as absent; decided by AC5.
- Step `0`: shown with an empty bar (`0rem`, `0px`); no special case.
- The bare `radius` key (the theme's base radius) does not start with `radius-`, so it has no sample; the section description names it.

## Tests to write first
Page tests in `apps/gallery/src/pages/brand/layout-page.test.tsx` (new; vitest `docs`, `make test FILTER=layout-page`), whose full content is in Build notes step 3; each renders `<ThemeEditorProvider><BrandLayoutPage brand={brand} /></ThemeEditorProvider>` and finds sections as `section[aria-labelledby="<id>"]` (the id itself is on the heading).
- AC1 — three one-line edits to existing tests (Build notes step 6): in `apps/gallery/src/pages/brand-routes.test.tsx` "has one loader per brand page" add `"Layout and spacing"` after `"Motion"` in the expected `BRAND_ROUTES` label list; in `apps/gallery/src/app-nav.test.tsx` add `"Layout and spacing",` after `"Motion",` in `PAGE_LINKS`; in `apps/gallery/src/app.test.tsx` add `["/brand/layout", "Layout and spacing"],` after `["/brand/motion", "Motion"],` in `PAGE_TITLES`. The `describe.each(BRAND_ROUTES)` harness then also renders the new page. Each fails before the work: the label list ends at "Motion" (`brand-routes`), the sidebar's links differ (`app-nav`), and `#/brand/layout` shows "Page not found" (`app.test`, "Unable to find role=heading and name Layout and spacing").
- AC2 — "orders the layout sections" (write this one first) — with `jplimack`, asserts the `aria-labelledby` of every `section.jp-brand-section` equals `["layout-rules", "layout-spacing", "layout-radius", "layout-containers"]` and the `li` texts of the `layout-rules` section equal `jplimack.layout` — fails before the work because `./layout-page.tsx` does not exist (the import fails).
- AC3 — "tables the spacing scale" — asserts the `layout-spacing` section's `tbody tr` count equals `SPACE_STEPS.length` (16), and for each step `i` with `name = space-${String(step).replace(".", "-")}` that row `i`'s `textContent` contains `--jp-${name}`, `${step * SPACE_UNIT_REM}rem` and `${step * SPACE_UNIT_REM * PX_PER_REM}px` (`PX_PER_REM = 16`), and its `.g-space-bar`'s `style.getPropertyValue("--g-space-bar")` equals `var(--jp-${name})` — fails before the work because the import fails.
- AC4 — "shows radii, containers and breakpoints" — asserts the `--g-radius-sample` values of the `layout-radius` section's `.g-radius-sample`s equal `Object.keys(SCALARS).filter((key) => key.startsWith("radius-")).map((key) => `var(--jp-${key})`)`, the first `layout-containers` table's `tbody tr` count equals the number of `SCALARS` keys starting `container-`, and the second table's equals `Object.keys(BREAKPOINTS).length` — fails before the work because the import fails.
- AC5 — "omits rules when the brand has no layout" and "… an empty layout" (one `it.each<[string, Brand]>`) — over `withoutLayout` (`const { layout: _layout, ...withoutLayout } = jplimack;`, because `exactOptionalPropertyTypes` rejects `layout: undefined`) and `{ ...jplimack, layout: [] }`; asserts `section[aria-labelledby="layout-rules"]` is null; positive control: AC2's test finds that section with `jplimack` through the same selector — fails before the work because the import fails.

## Provides
- `apps/gallery/src/pages/brand/layout-page.tsx`: `export function BrandLayoutPage({ brand }: { brand: Brand })` (return type inferred), registered as `/brand/layout` (a `BRAND_PAGES` entry in `apps/gallery/src/site-map.ts` plus a `BRAND_LOADERS` entry keyed `"Layout and spacing"`). T-0416 registers Applications after it.
- Gallery CSS `.g-space-bar`, `.g-radius-samples`, `.g-radius-sample`.

## Relies on
- T-0410 — `BRAND_LOADERS` (keyed by page label), `BRAND_ROUTES` and the harness in `brand-routes.test.tsx`; `BRAND_PAGES` in `site-map.ts` (from T-0370) as reshaped by T-0410.
- T-0414 — `Brand.layout?: string[]` and `jplimack.layout` (three rules).
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page in a lazy chunk; `make gallery-budget` must still pass.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Token definitions; `jplimack`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 10 (T-0373, T-0410, T-0435, T-0366), merged with T-0374, T-0411, T-0412 and T-0413 built in parallel: the build notes were applied as written; `make typecheck`, `make test` (all suites), `make gallery-budget` and `make lint` (after `make fmt`) passed. Before the work every test fails with the reason given. Corrected here: `SCALARS` has seven `radius-` keys, not five (`radius-button` and `radius-badge` too), so the lead no longer says "five radii"; adding a brand page also changes the sidebar (`app-nav.test.tsx`) and route (`app.test.tsx`) tests, now in AC1; `it.each` over the two brands needs `<[string, Brand]>` (with `as const` the `layout: []` tuple is readonly and fails typecheck). Shared files with T-0374 (parallel): `site-map.ts` (T-0374 changes the Overview line, this task inserts after Motion), `app.test.tsx` (T-0374 changes the `"/"` line, this task inserts after the motion line) and `app-nav.test.tsx` (T-0374 appends a test at the end); `git merge-file` merges them cleanly. Exemplar: `apps/gallery/src/pages/tokens-page.tsx` (token tables).

## Build notes
1. Read `apps/gallery/src/site-map.ts` (`BRAND_PAGES`), `apps/gallery/src/pages/brand-routes.ts` (`BRAND_LOADERS`), `apps/gallery/src/pages/brand/motion-page.tsx` (page structure), `packages/styles/src/tokens/definitions.ts` (`SPACE_STEPS`, `SPACE_UNIT_REM`, `SCALARS`, `BREAKPOINTS`) and the `/* Brand book */` block of `apps/gallery/src/gallery.css`.
2. Write the test file of step 3 and the three edits of step 6 first, then run `make -o node_modules/.install-stamp test FILTER=layout-page` (fails: import), `FILTER=brand-routes`, `FILTER=app-nav` and `FILTER=app.test` (one failure each, as in Tests to write first).
3. Create `apps/gallery/src/pages/brand/layout-page.test.tsx`:
   ```tsx
   import type { Brand } from "@jplimack/styles/brand";
   import { jplimack } from "@styles-src/brand/jplimack.ts";
   import {
     BREAKPOINTS,
     SCALARS,
     SPACE_STEPS,
     SPACE_UNIT_REM,
   } from "@styles-src/tokens/definitions.ts";
   import { render } from "@testing-library/react";
   import { describe, expect, it } from "vitest";
   import { ThemeEditorProvider } from "../../theme-state.tsx";
   import { BrandLayoutPage } from "./layout-page.tsx";

   const PX_PER_REM = 16;

   function renderPage(brand: Brand): HTMLElement {
     return render(
       <ThemeEditorProvider>
         <BrandLayoutPage brand={brand} />
       </ThemeEditorProvider>,
     ).container;
   }

   function section(container: HTMLElement, id: string): Element | null {
     return container.querySelector(`section[aria-labelledby="${id}"]`);
   }

   describe("layout page", () => {
     it("orders the layout sections", () => {
       const container = renderPage(jplimack);
       expect(
         Array.from(container.querySelectorAll("section.jp-brand-section"), (item) =>
           item.getAttribute("aria-labelledby"),
         ),
       ).toEqual(["layout-rules", "layout-spacing", "layout-radius", "layout-containers"]);
       expect(
         Array.from(
           section(container, "layout-rules")?.querySelectorAll("li") ?? [],
           (item) => item.textContent,
         ),
       ).toEqual(jplimack.layout);
     });

     it("tables the spacing scale", () => {
       const rows = Array.from(
         section(renderPage(jplimack), "layout-spacing")?.querySelectorAll("tbody tr") ?? [],
       );
       expect(rows).toHaveLength(SPACE_STEPS.length);
       SPACE_STEPS.forEach((step, i) => {
         const name = `space-${String(step).replace(".", "-")}`;
         const row = rows[i];
         expect(row?.textContent).toContain(`--jp-${name}`);
         expect(row?.textContent).toContain(`${step * SPACE_UNIT_REM}rem`);
         expect(row?.textContent).toContain(`${step * SPACE_UNIT_REM * PX_PER_REM}px`);
         expect(
           row?.querySelector<HTMLElement>(".g-space-bar")?.style.getPropertyValue("--g-space-bar"),
         ).toBe(`var(--jp-${name})`);
       });
     });

     it("shows radii, containers and breakpoints", () => {
       const container = renderPage(jplimack);
       expect(
         Array.from(
           section(container, "layout-radius")?.querySelectorAll<HTMLElement>(".g-radius-sample") ??
             [],
           (sample) => sample.style.getPropertyValue("--g-radius-sample"),
         ),
       ).toEqual(
         Object.keys(SCALARS)
           .filter((key) => key.startsWith("radius-"))
           .map((key) => `var(--jp-${key})`),
       );
       const tables = section(container, "layout-containers")?.querySelectorAll("table");
       expect(tables?.[0]?.querySelectorAll("tbody tr")).toHaveLength(
         Object.keys(SCALARS).filter((key) => key.startsWith("container-")).length,
       );
       expect(tables?.[1]?.querySelectorAll("tbody tr")).toHaveLength(Object.keys(BREAKPOINTS).length);
     });

     const { layout: _layout, ...withoutLayout } = jplimack;
     it.each<[string, Brand]>([
       ["no layout", withoutLayout],
       ["an empty layout", { ...jplimack, layout: [] }],
     ])("omits rules when the brand has %s", (_label, brand) => {
       expect(section(renderPage(brand), "layout-rules")).toBeNull();
     });
   });
   ```
4. Create `apps/gallery/src/pages/brand/layout-page.tsx`:
   ```tsx
   import { BrandSection } from "@jplimack/styles";
   import type { Brand } from "@jplimack/styles/brand";
   import { withCustomProperties } from "@styles-src/internal/layout-style.ts";
   import {
     BREAKPOINTS,
     SCALARS,
     SPACE_STEPS,
     SPACE_UNIT_REM,
   } from "@styles-src/tokens/definitions.ts";
   import { PageHeader } from "../../ui.tsx";

   const PX_PER_REM = 16;
   const spaceName = (step: number) => `space-${String(step).replace(".", "-")}`;
   const RADII = Object.entries(SCALARS).filter(([key]) => key.startsWith("radius-"));
   const CONTAINERS = Object.entries(SCALARS).filter(([key]) => key.startsWith("container-"));

   export function BrandLayoutPage({ brand }: { brand: Brand }) {
     return (
       <article>
         <PageHeader
           eyebrow="Brand book"
           title="Layout and spacing"
           lead="One spacing scale, one radius scale, four container widths."
         />
         {brand.layout && brand.layout.length > 0 ? (
           <BrandSection id="layout-rules" title="Rules">
             <ul className="g-list">
               {brand.layout.map((rule) => (
                 <li key={rule}>{rule}</li>
               ))}
             </ul>
           </BrandSection>
         ) : null}
         <BrandSection
           id="layout-spacing"
           title="Spacing"
           description="Every gap is a step of the 4 px scale."
         >
           <div className="g-table-wrap">
             <table className="g-table">
               <thead>
                 <tr>
                   <th scope="col">Token</th>
                   <th scope="col">rem</th>
                   <th scope="col">px</th>
                   <th scope="col">Size</th>
                 </tr>
               </thead>
               <tbody>
                 {SPACE_STEPS.map((step) => (
                   <tr key={step}>
                     <th scope="row">
                       <code>--jp-{spaceName(step)}</code>
                     </th>
                     <td>{step * SPACE_UNIT_REM}rem</td>
                     <td>{step * SPACE_UNIT_REM * PX_PER_REM}px</td>
                     <td>
                       <span
                         className="g-space-bar"
                         style={withCustomProperties(
                           { "--g-space-bar": `var(--jp-${spaceName(step)})` },
                           undefined,
                         )}
                       />
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         </BrandSection>
         <BrandSection
           id="layout-radius"
           title="Radius"
           description="Radii derive from --jp-radius, so a theme changes them all at once; --jp-radius-full stays a pill."
         >
           <div className="g-radius-samples">
             {RADII.map(([key]) => (
               <figure
                 key={key}
                 className="g-radius-sample"
                 style={withCustomProperties({ "--g-radius-sample": `var(--jp-${key})` }, undefined)}
               >
                 <figcaption>
                   <code>--jp-{key}</code>
                 </figcaption>
               </figure>
             ))}
           </div>
         </BrandSection>
         <BrandSection
           id="layout-containers"
           title="Containers and breakpoints"
           description="Media queries cannot read tokens, so breakpoints repeat the container rem values."
         >
           <div className="g-table-wrap">
             <table className="g-table">
               <thead>
                 <tr>
                   <th scope="col">Token</th>
                   <th scope="col">Value</th>
                   <th scope="col">Use</th>
                 </tr>
               </thead>
               <tbody>
                 {CONTAINERS.map(([key, token]) => (
                   <tr key={key}>
                     <th scope="row">
                       <code>--jp-{key}</code>
                     </th>
                     <td>{token.value}</td>
                     <td>{token.description}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
           <div className="g-table-wrap">
             <table className="g-table">
               <thead>
                 <tr>
                   <th scope="col">Name</th>
                   <th scope="col">Min width</th>
                 </tr>
               </thead>
               <tbody>
                 {Object.entries(BREAKPOINTS).map(([name, width]) => (
                   <tr key={name}>
                     <th scope="row">{name}</th>
                     <td>{width}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         </BrandSection>
       </article>
     );
   }
   ```
5. Register the page. In `apps/gallery/src/site-map.ts`, insert directly after the `/brand/motion` entry of `BRAND_PAGES` (the last entry):
   ```ts
     {
       path: "/brand/layout",
       label: "Layout and spacing",
       description: "The spacing scale, radii, container widths and breakpoints.",
     },
   ```
   In `apps/gallery/src/pages/brand-routes.ts`, insert directly after the `Motion:` line of `BRAND_LOADERS`:
   ```ts
     "Layout and spacing": () =>
       import("./brand/layout-page.tsx").then((module) => module.BrandLayoutPage),
   ```
   T-0374 (parallel) changes only the Overview entry's `path` in `site-map.ts`; leave that line as you find it.
6. Existing tests, one inserted line each, nothing else changed: in `apps/gallery/src/pages/brand-routes.test.tsx` add `      "Layout and spacing",` after `      "Motion",` (inside "has one loader per brand page"); in `apps/gallery/src/app-nav.test.tsx` add `  "Layout and spacing",` after `  "Motion",` in `PAGE_LINKS`; in `apps/gallery/src/app.test.tsx` add `  ["/brand/layout", "Layout and spacing"],` after `  ["/brand/motion", "Motion"],` in `PAGE_TITLES`.
7. CSS: in `apps/gallery/src/gallery.css`, insert the following directly after the `.g-principle { margin-bottom: var(--jp-space-8); }` rule and before the `/* Theme editor */` comment, leaving one blank line on each side. Parallel tasks insert after other rules (T-0411 after `.g-logo-tile__label`, T-0412 after `.g-content .g-ramp h3`, T-0413 after `.g-scale-sample`, T-0374 at the end of the file); do not move or reorder anything else.
   ```css
   .g-space-bar {
     display: block;
     inline-size: var(--g-space-bar);
     block-size: var(--jp-space-3);
     border-radius: var(--jp-radius-sm);
     background: var(--jp-color-fg);
   }

   .g-radius-samples {
     display: grid;
     grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
     gap: var(--jp-space-4);
   }

   .g-radius-sample {
     display: grid;
     place-items: end start;
     aspect-ratio: 1;
     margin: 0;
     padding: var(--jp-space-3);
     border: calc(var(--jp-border-width) * 2) solid var(--jp-color-fg);
     border-radius: var(--g-radius-sample);
     background: var(--jp-color-surface);
   }

   .g-radius-sample code {
     font-size: var(--jp-text-xs);
   }
   ```
8. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-budget` (it builds the gallery first). Then ask for an unsandboxed run of `make fmt` followed by `make lint` (Trunk's cache is outside the sandbox); if it is refused, report lint as not run. No browser check.

## Evidence
- Built by a Sonnet builder from this specification, commit 85fc96e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2660 passed. `make test-react18`: 2660 passed. `make gallery-budget`: 153,239 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
