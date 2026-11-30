---
id: T-0407
title: Render the gallery's brand pages with the library brand components
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0050
implements: []
depends_on: [T-0400, T-0401, T-0402, T-0403, T-0404, T-0405, T-0406]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand-pages.tsx, apps/gallery/src/pages/component-page.tsx, apps/gallery/src/ui.tsx, apps/gallery/src/gallery.css, apps/gallery/src/pages/brand-pages.test.tsx]
reuses: [T-0400, T-0401, T-0402, T-0403, T-0404, T-0405, T-0406]
profile: ""
relates_to: [T-0351]
derived_from: "tasks/backlog/m1/T-0050-brand-components.md — 'the gallery currently has ad-hoc versions in brand-pages.tsx and ui.tsx that should be replaced by them'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0400, T-0401, T-0402, T-0403, T-0404, T-0405, T-0406]
---

## Outcome
The gallery's brand book is drawn entirely by the library's brand components, so what apps get is what the brand book shows.

## Out of scope
- New brand pages (Iconography, Imagery, Motion, Layout, Applications, Downloads): T-0410 to T-0418.
- The gallery `Section` and `PageHeader` used by docs pages: unchanged; only brand pages switch to `BrandSection`.
- The contrast table, the type-scale table and the PNG export button: gallery-specific, kept as they are.
- Code-splitting brand pages: T-0351 (another slice); this task does not touch the gallery shell or its entry point.
- Added scope, stated: the Overview hero's `radial-gradient` background (`.g-brand-hero` in `gallery.css`) becomes a flat `var(--jp-color-bg-subtle)`, because the owner rejects gradients (D-003).

## Acceptance criteria
- AC1. Given the Colour page rendered with `jplimack`, when it is inspected, then it contains exactly `jplimack.colors.length` `.jp-color-swatch` elements inside a `role="list"` named "Brand colours", one `role="list"` per hue named "<hue> ramp" (`data-layout="ramp"`) and one named "Chart palette", and no element with a class starting `g-swatch` or `g-chip`.
- AC2. Given the Typography page, when it is inspected, then it contains exactly `jplimack.typography.length` `figure.jp-type-specimen` elements and no `.g-specimen`.
- AC3. Given the Logo page, when it is inspected, then it contains one `figure.jp-clear-space`, `jplimack.logoRules.misuse.length` `.jp-do-dont[data-kind="dont"]`, and for each logo two `a.jp-asset-download` whose `download` attributes are `jplimack-<variant>-light.svg` and `jplimack-<variant>-dark.svg` and whose `href` starts with `data:image/svg+xml`.
- AC4. Given the Voice page and a component page whose meta has `usage` (Button), when they are inspected, then every do/don't is a `.jp-do-dont`, `apps/gallery/src/ui.tsx` no longer exports `DoDont`, and `gallery.css` has no `.g-dodont`, `.g-clear-space`, `.g-specimen`, `.g-swatch` or `.g-ramp__steps` rule (`.g-chip` stays: `tokens-page.tsx` still uses it).
- AC5. Given every brand page (Overview, Logo, Colour, Typography, Voice, Guidelines), when each is rendered on the server and on the client inside `ThemeEditorProvider`, then the server HTML contains `<h1`, the client render has exactly one `h1`, and axe reports no violations. (Regression guard: true before the change; it keeps the swap from breaking server rendering or accessibility.)

## Cases not decided here
- A brand with no misuse rules, no colours or no typography: decided here — the section renders with an empty list (an empty `role="list"` passes axe); no empty-state copy. `Brand` requires these arrays, so only a deliberately empty consumer brand (T-0432) hits it.
- Hue overrides from the theme editor: hex values in swatches and SVG downloads follow them exactly as today (`useHueOverrides`); no new behaviour.

## Tests to write first
All in `apps/gallery/src/pages/brand-pages.test.tsx` (new; vitest project `docs`). Each test renders `<ThemeEditorProvider><Page brand={jplimack} /></ThemeEditorProvider>` with `render` from `@testing-library/react` and queries its `container`.
- AC1 — "colour page draws swatches with the library" (write this one first) — renders `BrandColourPage`; asserts `screen.getByRole("list", { name: "Brand colours" }).querySelectorAll(".jp-color-swatch")` has length `jplimack.colors.length` (10); for each `hue` of `Object.keys(HUES)` (`HUES` from `@styles-src/tokens/definitions.ts`) `screen.getByRole("list", { name: `${hue} ramp` }).getAttribute("data-layout")` equals `"ramp"`; `screen.getByRole("list", { name: "Chart palette" })` exists; and `container.querySelectorAll('[class^="g-swatch"], [class^="g-chip"]')` has length 0 — fails before the work because the page has no list named "Brand colours" (`getByRole` throws).
- AC2 — "typography page uses type specimens" — renders `BrandTypographyPage`; asserts `container.querySelectorAll("figure.jp-type-specimen")` has length `jplimack.typography.length` (3) and `container.querySelectorAll(".g-specimen")` has length 0 — fails before the work because the first count is 0.
- AC3 — "logo page frames clear space and offers SVG downloads" — renders `BrandLogoPage`; asserts `container.querySelectorAll("figure.jp-clear-space")` has length 1, `container.querySelectorAll('.jp-do-dont[data-kind="dont"]')` has length `jplimack.logoRules.misuse.length` (5), `Array.from(container.querySelectorAll("a.jp-asset-download"), (link) => link.getAttribute("download"))` equals `jplimack.logos.flatMap((logo) => [`jplimack-${logo.variant}-light.svg`, `jplimack-${logo.variant}-dark.svg`])`, and every one of those links' `getAttribute("href")` starts with `"data:image/svg+xml"` — fails before the work because there is no `figure.jp-clear-space` (count 0).
- AC4 — "do and don't guidance uses the library DoDont" — renders `BrandVoicePage` and asserts `.jp-do-dont` count equals `jplimack.voice.principles.length * 2 + 2` (10) and `.g-dodont` count is 0; renders `<ComponentPage component={button} previewWidth="100%" />` (inside `ThemeEditorProvider`) where `button` is the manifest entry with `slug === "button"` (see Build notes 9) and asserts `.jp-do-dont` count equals `(button.usage?.do?.length ?? 0) + (button.usage?.dont?.length ?? 0)` (4 today) and `.g-dodont` count is 0; and asserts `"DoDont" in (await import("../ui.tsx"))` is `false` — fails before the work because both pages render the gallery's `.g-dodont` (the Voice page's `.g-dodont` count is 10, not 0). The CSS half: `grep -c "g-dodont\|g-clear-space\|g-specimen\|g-swatch\|g-ramp__steps" apps/gallery/src/gallery.css` prints `0` (recorded in the report).
- AC5 — `describe.each(BRAND_PAGE_CASES)("%s brand page", (_name, Page) => {})` holding two tests: "renders on the server" asserts `renderToString(<ThemeEditorProvider><Page brand={jplimack} /></ThemeEditorProvider>)` contains `"<h1"`; "has one h1 and no accessibility violations" asserts `container.querySelectorAll("h1")` has length 1 and `await axeViolations(container)` (from `../../../../tools/axe.ts`) equals `[]`. Regression guard: these pass before the change, which is why AC1 is written first.

## Provides
- `apps/gallery/src/pages/brand-pages.test.tsx`: `const BRAND_PAGE_CASES = [["overview", BrandOverview], ["logo", BrandLogoPage], ["colour", BrandColourPage], ["typography", BrandTypographyPage], ["voice", BrandVoicePage], ["guidelines", BrandGuidelinesPage]] as const` and a `describe.each(BRAND_PAGE_CASES)` harness rendering each page with `jplimack` inside `ThemeEditorProvider` (T-0410 moves these tests into its route-table harness and deletes this file).
- `apps/gallery/src/ui.tsx` without `DoDont`; brand pages free of ad-hoc swatch, specimen and clear-space markup.

## Relies on
- T-0400 — `ColorSwatch` with `color`, `name`, `code`, `values`, `usage`, `size="compact"`.
- T-0401 — `Palette` with `label` and `layout="ramp"`, rendering `role="list"`.
- T-0402 — `TypeSpecimen` with `kind` (`"display" | "body" | "mono"`, the brand face's `role`), `name`, `token`, `sample`, `usage`.
- T-0403 — `DoDont` with `kind` and `example`.
- T-0404 — `ClearSpace` with `space` and `caption`.
- T-0405 — `AssetDownload` with `href`, `filename`, `label`, `format`, `detail`.
- T-0406 — `BrandSection` with `id`, `title`, `description`, `level`.

## Contract
None: gallery-internal; the gallery is a private app and nothing published changes.

## Measurement
- Benchmark: None: no hot path, and this task adds no route or chunk (it changes what existing pages render).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`jplimack` from `@styles-src/brand/jplimack.ts` and the generated manifest; both exist.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flight 2026-11-29 against the tree after wave 2 (6206121): T-0400 to T-0406 are done and their
props match Relies on (`TypeSpecimen` takes `kind`, not `role`; `Palette` is a `ul` with
`aria-label={label}` that wraps each child in an `li`). brand-pages.tsx still has the `Swatch`
helper, the brand-colour table, `g-ramp__steps`, `g-specimen`, `g-clear-space`, the "SVG for
{scheme}" buttons and `const slug` in `BrandLogoPage`; component-page.tsx imports `DoDont` from
`../ui.tsx`; gallery.css has every rule step 8 deletes and the `radial-gradient` in `.g-brand-hero`.
Counts from `brand.generated.json`: 10 colours, 3 typefaces, 5 misuse rules, 4 voice principles,
logos `primary`, `mark`, `wordmark`; Button usage 3 do + 1 don't. Dark `fg` with default hues is
`#f3ecde`. In a copy of the tree, steps 2–7 and the step 9 test file applied verbatim typecheck under
`apps/gallery/tsconfig.json` and `vitest run --project docs brand-pages` passes 16/16.

## Build notes
1. Open `apps/gallery/src/pages/brand-pages.tsx` (whole file), `apps/gallery/src/ui.tsx`, `apps/gallery/src/pages/component-page.tsx` lines 1-20 and 265-285, `apps/gallery/src/gallery.css` lines 370-570, and `apps/gallery/src/docs/pages.test.tsx` (the harness to copy).
2. Imports: add `AssetDownload, BrandSection, ClearSpace, ColorSwatch, DoDont, Palette, TypeSpecimen` to the existing `@jplimack/styles` import (sorted). Drop `DoDont, Section` from the `../ui.tsx` import in brand-pages.tsx (keep `PageHeader`).
3. Replace every `<Section` opening tag and `</Section>` closing tag in brand-pages.tsx with `<BrandSection` and `</BrandSection>`, keeping each one's `title`, `id` and `key` props exactly as they are. Inside the Ramps section keep the `<div className="g-ramp"><h3>` wrappers.
4. Colour page. The brand-colour `<div className="g-table-wrap">` table becomes:
   ```tsx
   <Palette label="Brand colours">
     {brand.colors.map((color) => {
       const name = color.token.replace(/^color-/, "");
       return (
         <ColorSwatch
           key={color.token}
           color={`var(--jp-${color.token})`}
           name={color.name}
           code={`--jp-${color.token}`}
           values={SCHEMES.map((scheme) => ({
             label: scheme === "light" ? "Light" : "Dark",
             value: oklchToHex(resolveSemantic(name, scheme, hues)),
           }))}
           usage={color.usage}
         />
       );
     })}
   </Palette>
   ```
   Each ramp keeps its `<div key={hue} className="g-ramp"><h3>{hue}</h3>` wrapper; the `g-ramp__steps` div inside becomes `<Palette label={`${hue} ramp`} layout="ramp">{RAMP_STEPS.map((step) => <ColorSwatch key={step} size="compact" color={`var(--jp-${hue}-${step})`} name={String(step)} code={oklchToHex(resolveRamp(`${hue}-${step}`, hues))} />)}</Palette>`. The chart palette's `g-ramp__steps` div becomes `<Palette label="Chart palette" layout="ramp">{CHART_COLORS.map((_, index) => <ColorSwatch key={index} size="compact" color={`var(--jp-chart-${index + 1})`} name={`chart-${index + 1}`} code={oklchToHex(resolveChart(index, "light"))} />)}</Palette>` (the existing `key={index}` stays). Delete the local `Swatch` function.
5. Typography page: each face → `<TypeSpecimen key={face.role} kind={face.role} name={face.name} token={face.token} sample={face.specimen} usage={face.usage} />`.
6. Logo page. `BrandLogoPage` already declares `const slug = brand.name.toLowerCase();` (line 135): reuse it, do not declare it again. Replace the two "SVG for {scheme}" `Button`s with a `<div className="g-grid-2">` placed before the `g-actions` div and holding, for each `scheme` of `SCHEMES`:
   ```tsx
   <AssetDownload
     key={scheme}
     href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg(logo, exportPalette(scheme, hues)))}`}
     filename={`${slug}-${logo.variant}-${scheme}.svg`}
     label={`${logo.label}, for ${scheme} backgrounds`}
     format="SVG"
     detail={`Minimum width ${logo.minWidth}px`}
   />
   ```
   The `g-actions` div then holds only the PNG `Button`; keep it, its error alert and the `download`/`svgToPng` helpers. Remove the `<span className="g-meta">Minimum width {logo.minWidth}px</span>` (now in `detail`). Clear space: add module-level `const CLEAR_SPACE_MARK_REM = 3;` and replace the section body with
   ```tsx
   {brand.logos[0] ? (
     <ClearSpace space={`${CLEAR_SPACE_MARK_REM / 2}rem`} caption={brand.logoRules.clearSpace}>
       {createElement(brand.logos[0].Artwork, { height: `${CLEAR_SPACE_MARK_REM}rem`, "aria-hidden": true })}
     </ClearSpace>
   ) : null}
   ```
   (the guard is required by `noUncheckedIndexedAccess`; the separate `<p>{brand.logoRules.clearSpace}</p>` goes, the caption carries it). Misuse: `<DoDont key={rule} kind="dont">{rule}</DoDont>` with `DoDont` from `@jplimack/styles`.
7. Voice page and `component-page.tsx`: import `DoDont` from `@jplimack/styles` (component-page already imports `* as Library` and named items from `@jplimack/styles`; add `DoDont` to the named import and drop it from `../ui.tsx`). Delete `DoDont` from `ui.tsx`.
8. `gallery.css`: delete `.g-dodont*`, `.g-clear-space*`, `.g-ramp__steps`, `.g-swatch__*`, `.g-specimen*`. Change `.g-brand-hero` `background` to `var(--jp-color-bg-subtle);` (no gradient). Keep `.g-chip` (the Tokens page uses it). Run `grep -rn "g-dodont\|g-clear-space\|g-specimen\|g-swatch\|g-ramp__steps" apps/gallery/src` — must print nothing.
9. Test file `apps/gallery/src/pages/brand-pages.test.tsx`: copy the structure of `apps/gallery/src/docs/pages.test.tsx`. Imports: `render`, `screen` from `@testing-library/react`; `renderToString` from `react-dom/server`; `describe`, `expect`, `it` from `vitest`; `axeViolations` from `../../../../tools/axe.ts`; `type Manifest` from `@jplimack/styles`; `jplimack` from `@styles-src/brand/jplimack.ts`; `HUES` from `@styles-src/tokens/definitions.ts`; `manifest` from `../../../../packages/styles/manifest.generated.json` with `{ type: "json" }`; `ThemeEditorProvider` from `../theme-state.tsx`; the six pages from `./brand-pages.tsx`; `ComponentPage` from `./component-page.tsx`. Find Button with
   ```ts
   const button = (manifest as unknown as Manifest).components.find((entry) => entry.slug === "button");
   if (!button) throw new Error("the manifest has no button entry");
   ```
   (the JSON's inferred types are wider than `ComponentDoc`, so it is cast through `unknown`). `BRAND_PAGE_CASES` is as in Provides.
10. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `generate`, `typecheck`, `test`, `gallery-build`. Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
11. Browser check: `make gallery`, open http://localhost:5173 and switch the scheme with the `ThemeToggle` in the gallery header.
   - `#/brand/colour`: light — the "Brand colours" cards show ten chips with their names, tokens and Light/Dark hex values, the Paper chip off-white with a visible border; dark — the same cards on the dark page, Ink's chip now off-white and Paper's near-black, hex values unchanged. Each ramp reads as one even strip of twelve chips at "Full width" in both schemes and wraps into even rows at "Phone · 375".
   - `#/brand/logo`: in both schemes each logo section shows two download cards; clicking "Primary lockup, for dark backgrounds" saves `jplimack-primary-dark.svg`, whose wordmark ink is the dark scheme's light `fg` colour (`#f3ecde` with default hues). The clear-space figure is a dashed outline around the mark with no hatching, light and dark.
   - `#/brand/typography`, `#/brand/voice` and `#/components/button` (Usage section): the specimens and every do/don't card render with the library styles (green/red start rule, tag chip) in both schemes.
   - `#/`: the Overview hero background is a flat tint in both schemes, no gradient.
   - Open the Theme editor and change the accent hue: the Signal swatch's hex values and the colours in a newly downloaded SVG change with it.
12. Pitfalls: `logoSvg(logo: BrandLogo, palette: LogoPalette): string` is defined and exported in brand-pages.tsx itself, above `download`; call it there, do not move or redeclare it. Keep imports sorted the way Biome sorts them; do not add `"use client"` in the gallery.

## Evidence
- Built by a Sonnet builder from this specification, commit ff1f9cd, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2386 passed. `make test-react18`: 2386 passed.
- `make pack-check`: pass. `make test-consumers`: 3 built. `make mcp-inspect`: stdio and http ok. `make agent-verify-check`: pass. `make test-e2e`: 4 passed. `make generate-check`: pass.
- The independent review of this wave was stopped at the owner's request before it reported.
