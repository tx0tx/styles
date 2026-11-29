---
id: T-0415
title: Add the brand book's Layout and spacing page
kind: feature
state: draft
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
touches: [apps/gallery/src/pages/brand/layout-page.tsx, apps/gallery/src/site-map.ts, apps/gallery/src/pages/brand-routes.ts, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Layout and spacing; data from jplimack.layout (T-0414) and SPACE_STEPS, SCALARS, BREAKPOINTS in packages/styles/src/tokens/definitions.ts"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A designer or developer can read the brand's layout rules next to the spacing scale, radii, container widths and breakpoints they apply to.

## Out of scope
- Changing any token value.
- The Tokens foundation page (`apps/gallery/src/pages/tokens-page.tsx`), which lists every token generically; this page shows the layout subset visually.

## Acceptance criteria
- AC1. Given `BRAND_PAGES` and `BRAND_ROUTES`, when they are read, then `{ path: "/brand/layout", label: "Layout and spacing", description: "The spacing scale, radii, container widths and breakpoints." }` comes right after Motion and has a loader, and the T-0410 harness renders it (one h1, no axe violations).
- AC2. Given the page with `jplimack`, when it renders, then it has `BrandSection`s with ids `layout-rules`, `layout-spacing`, `layout-radius`, `layout-containers`, in that order, and `layout-rules` lists the three `jplimack.layout` rules.
- AC3. Given the "Spacing" section, when it renders, then its table has one row per `SPACE_STEPS` entry, each naming `--jp-space-<step>` with `.` written as `-` (e.g. `--jp-space-1-5`), its rem value (`step × SPACE_UNIT_REM`, e.g. `0.375rem`) and px value (rem × 16, e.g. `6px`), and a `.g-space-bar` whose inline custom property `--g-space-bar` is `var(--jp-space-<step>)` (the CSS sets `inline-size` from it).
- AC4. Given the "Radius" and "Containers and breakpoints" sections, when they render, then there is one `.g-radius-sample` per `SCALARS` key starting `radius-`, in `SCALARS` order, each with the inline custom property `--g-radius-sample: var(--jp-<key>)` (the CSS sets `border-radius` from it), one row per key starting `container-`, and one row per `BREAKPOINTS` entry.
- AC5. Given a brand without `layout` (and again given `layout: []`), when the page renders, then there is no `layout-rules` section. Positive control: with `jplimack` (AC2) the same query finds it.

## Cases not decided here
- `layout: []`: treated as absent; decided by AC5.
- Step `0`: shown with an empty bar; no special case.

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (vitest `docs`). Page tests render `<ThemeEditorProvider><BrandLayoutPage brand={brand} /></ThemeEditorProvider>` for the brand each test names (import from `./brand/layout-page.tsx`) and look sections up as `container.querySelector('section[aria-labelledby="<id>"]')` (the id itself is on the heading).
- AC1 — "lists Layout and spacing after Motion" — changes T-0410's AC1 expected label list to `["Overview", "Logo", "Colour", "Typography", "Voice and tone", "Iconography", "Imagery", "Motion", "Layout and spacing"]` and asserts `BRAND_ROUTES.find((route) => route.label === "Layout and spacing")` has `path` `"/brand/layout"` and description `"The spacing scale, radii, container widths and breakpoints."`; the T-0410 `describe.each(BRAND_ROUTES)` harness then renders it — fails before the work because the label list ends at "Motion".
- AC2 — "orders the layout sections" (write this one first among the page tests) — with `jplimack`, asserts `Array.from(container.querySelectorAll("section.jp-brand-section"), (section) => section.getAttribute("aria-labelledby"))` equals `["layout-rules", "layout-spacing", "layout-radius", "layout-containers"]` and, for `rulesSection` (the `layout-rules` section), `Array.from(rulesSection.querySelectorAll("li"), (item) => item.textContent)` equals `jplimack.layout` — fails before the work because `./brand/layout-page.tsx` does not exist.
- AC3 — "tables the spacing scale" — imports `SPACE_STEPS` and `SPACE_UNIT_REM` from `@styles-src/tokens/definitions.ts`; in the `layout-spacing` section asserts `tbody tr` count equals `SPACE_STEPS.length` (16), and for each step `i` with `const name = `space-${String(step).replace(".", "-")}`` that row `i`'s `textContent` contains `--jp-${name}`, `${step * SPACE_UNIT_REM}rem` and `${step * SPACE_UNIT_REM * PX_PER_REM}px` (`const PX_PER_REM = 16` in the test), and its `.g-space-bar`'s `style.getPropertyValue("--g-space-bar")` equals `var(--jp-${name})` — fails before the work because the page module does not exist.
- AC4 — "shows radii, containers and breakpoints" — imports `SCALARS` and `BREAKPOINTS`; asserts, for `radiusSection` (the `layout-radius` section), `Array.from(radiusSection.querySelectorAll<HTMLElement>(".g-radius-sample"), (sample) => sample.style.getPropertyValue("--g-radius-sample"))` equals `Object.keys(SCALARS).filter((key) => key.startsWith("radius-")).map((key) => `var(--jp-${key})`)` (5 entries), and in the `layout-containers` section the first table's `tbody tr` count equals the number of `SCALARS` keys starting `container-` (4) and the second table's equals `Object.keys(BREAKPOINTS).length` (4) — fails before the work because the page module does not exist.
- AC5 — "omits rules when the brand has none" — `it.each` over `withoutLayout` (built as `const { layout: _layout, ...withoutLayout } = jplimack;`, because `exactOptionalPropertyTypes` rejects `layout: undefined`) and `{ ...jplimack, layout: [] }`; asserts `container.querySelector('section[aria-labelledby="layout-rules"]')` is null; positive control: AC2's test finds that section with `jplimack` through the same selector — fails before the work because the page module does not exist.

## Provides
- `apps/gallery/src/pages/brand/layout-page.tsx`: `export function BrandLayoutPage({ brand }: { brand: Brand })` (return type inferred), registered as `/brand/layout` (a `BRAND_PAGES` entry in `apps/gallery/src/site-map.ts` plus a `BRAND_LOADERS` entry keyed `"Layout and spacing"`).
- Gallery CSS `.g-space-bar`, `.g-radius-samples`, `.g-radius-sample`.

## Relies on
- T-0410 — `BRAND_LOADERS` (keyed by page label), `BRAND_ROUTES` and the harness in `brand-routes.test.tsx`; `BRAND_PAGES` in `site-map.ts` (from T-0370) as reshaped by T-0410.
- T-0414 — `Brand.layout?: string[]` and `jplimack.layout`.
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Token definitions; `jplimack`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/site-map.ts` (`BRAND_PAGES`), `apps/gallery/src/pages/brand-routes.ts` (`BRAND_LOADERS`), `apps/gallery/src/pages/brand/motion-page.tsx` (structure to copy), `packages/styles/src/tokens/definitions.ts` lines 322-370 and 499-505, `apps/gallery/src/pages/tokens-page.tsx` (table markup).
2. Register: in `site-map.ts` add after the Motion entry `{ path: "/brand/layout", label: "Layout and spacing", description: "The spacing scale, radii, container widths and breakpoints." }`; in `brand-routes.ts` add `"Layout and spacing": () => import("./brand/layout-page.tsx").then((module) => module.BrandLayoutPage),` to `BRAND_LOADERS`.
3. Imports: `import { BrandSection } from "@jplimack/styles";`, `import type { Brand } from "@jplimack/styles/brand";`, `import { withCustomProperties } from "@styles-src/internal/layout-style.ts";`, `import { BREAKPOINTS, SCALARS, SPACE_STEPS, SPACE_UNIT_REM } from "@styles-src/tokens/definitions.ts";`, `import { PageHeader } from "../../ui.tsx";`. Constants: `const PX_PER_REM = 16;`, `const spaceName = (step: number) => `space-${String(step).replace(".", "-")}`;`, `const RADII = Object.entries(SCALARS).filter(([key]) => key.startsWith("radius-"));`, `const CONTAINERS = Object.entries(SCALARS).filter(([key]) => key.startsWith("container-"));`.
4. Sections, in this order, after `<PageHeader eyebrow="Brand book" title="Layout and spacing" lead="One spacing scale, five radii, four widths." />`:
   - `{brand.layout && brand.layout.length > 0 ? (<BrandSection id="layout-rules" title="Rules"><ul className="g-list">{brand.layout.map((rule) => <li key={rule}>{rule}</li>)}</ul></BrandSection>) : null}`.
   - `<BrandSection id="layout-spacing" title="Spacing" description="Every gap is a step of the 4 px scale.">` holding `<div className="g-table-wrap"><table className="g-table">` with header cells Token, rem, px, Size (`<th scope="col">`) and one row per `step` of `SPACE_STEPS`: `<tr key={step}><th scope="row"><code>--jp-{spaceName(step)}</code></th><td>{step * SPACE_UNIT_REM}rem</td><td>{step * SPACE_UNIT_REM * PX_PER_REM}px</td><td><span className="g-space-bar" style={withCustomProperties({ "--g-space-bar": `var(--jp-${spaceName(step)})` }, undefined)} /></td></tr>`.
   - `<BrandSection id="layout-radius" title="Radius" description="Every radius derives from --jp-radius; a theme changes them all at once.">` holding `<div className="g-radius-samples">{RADII.map(([key]) => (<figure key={key} className="g-radius-sample" style={withCustomProperties({ "--g-radius-sample": `var(--jp-${key})` }, undefined)}><figcaption><code>--jp-{key}</code></figcaption></figure>))}</div>`.
   - `<BrandSection id="layout-containers" title="Containers and breakpoints" description="Media queries cannot read tokens, so breakpoints repeat the container rem values.">` holding two `.g-table-wrap` tables: first Token / Value / Use with one row per `[key, token]` of `CONTAINERS` (`<code>--jp-{key}</code>`, `token.value`, `token.description`); second Name / Min width with one row per `[name, width]` of `Object.entries(BREAKPOINTS)`.
5. CSS (append under `/* Brand book */` in gallery.css; flat fills only): `.g-space-bar { display: block; inline-size: var(--g-space-bar); block-size: var(--jp-space-3); border-radius: var(--jp-radius-sm); background: var(--jp-color-fg); }`; `.g-radius-samples { display: grid; grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); gap: var(--jp-space-4); }`; `.g-radius-sample { display: grid; place-items: end start; aspect-ratio: 1; margin: 0; padding: var(--jp-space-3); border: calc(var(--jp-border-width) * 2) solid var(--jp-color-fg); border-radius: var(--g-radius-sample); background: var(--jp-color-surface); }`, `.g-radius-sample code { font-size: var(--jp-text-xs); }`.
6. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-build`. Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
7. Browser check: `make gallery`, open http://localhost:5173/#/brand/layout and switch the scheme with the `ThemeToggle` in the gallery header. Light: in "Spacing" each row's `.g-space-bar` is a near-black bar, growing in even steps from nothing (`space-0`) to 8rem (`space-32`); in "Radius" five white squares with a thick near-black border show visibly different corners, `radius-full` a circle. Dark: the bars and borders are off-white on the dark page and the squares use the dark surface. With the DevTools device toolbar at 375 px wide, the spacing table either fits or scrolls horizontally inside `.g-table-wrap` without the page itself scrolling sideways, in both schemes.
