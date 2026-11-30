---
id: T-0401
title: Add the Palette brand component
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: [T-0400]
awaits: []
lanes: []
touches: [packages/styles/src/components/palette, packages/styles/src/components/index.generated.ts, packages/styles/src/styles.generated.css, packages/styles/manifest.generated.json, packages/styles/llms.generated.txt]
reuses: [T-0400]
profile: ""
relates_to: []
derived_from: "E-006 brand components — Palette; replaces .g-ramp__steps and the brand colour table in apps/gallery/src/pages/brand-pages.tsx"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0400]
---

## Outcome
An app can present a named set of colour swatches as one list, laid out as cards or as a ramp, using `<Palette>`.

## Out of scope
- The swatch itself: `ColorSwatch`, T-0400.
- Generating swatches from a `Brand` or from token data: callers map their data to children (the gallery does it in T-0407).
- Selecting a colour: Palette is not interactive; `ColorPicker` already exists for that.

## Acceptance criteria
- AC1. Given `<Palette label="Brand colours">` with three `ColorSwatch` children, when it renders, then the root has `role="list"` and `aria-label="Brand colours"`, and it has exactly three children with `role="listitem"`, each wrapping one `.jp-color-swatch` in order.
- AC2. Given children `[<ColorSwatch key="ink" color="var(--jp-color-fg)" name="Ink" />, null, false, <ColorSwatch key="paper" color="var(--jp-color-bg)" name="Paper" />]`, when it renders, then exactly two `role="listitem"` elements exist. Positive control: the same query on AC1's render returns three.
- AC3. Given `layout="ramp"`, when it renders, then the root has `data-layout="ramp"`; given no `layout`, it has `data-layout="cards"`.

## Cases not decided here
- No children at all: renders an empty list with its label; axe accepts an empty `role="list"`. Covered implicitly by the type (`children` optional); no criterion because nothing renders inside it.
- Non-swatch children (text, other elements): wrapped in a list item like any child. Decided here: Palette does not inspect child types.

## Tests to write first
- AC1 — "names the list and wraps each swatch in a list item" — `packages/styles/src/components/palette/palette.test.tsx` (vitest project `styles`; write this one first) — renders `<Palette label="Brand colours">` with three children `<ColorSwatch color="var(--jp-color-fg)" name="Ink" />`, `<ColorSwatch color="var(--jp-color-bg)" name="Paper" />`, `<ColorSwatch color="var(--jp-color-ring)" name="Signal" />`; asserts `screen.getByRole("list", { name: "Brand colours" })` exists, `screen.getAllByRole("listitem")` has length 3, and `screen.getAllByRole("listitem").map((item) => item.querySelector(".jp-color-swatch__name")?.textContent)` equals `["Ink", "Paper", "Signal"]` — fails before the work because the scaffold renders a bare div, so `getByRole("list", { name: "Brand colours" })` throws.
- AC2 — "skips empty children" — same file — renders the AC2 children array and asserts `screen.getAllByRole("listitem")` has length 2; positive control: the AC1 test's length-3 assertion uses the same query — fails before the work because the scaffold renders no `listitem`, so `getAllByRole` throws.
- AC3 — "marks the layout as a data attribute" — same file — asserts `container.firstElementChild?.getAttribute("data-layout")` equals `"ramp"` for `layout="ramp"` and `"cards"` when `layout` is omitted — fails before the work because the scaffold sets `data-size`, so the attribute is `null`.

## Provides
- `Palette` from `@jplimack/styles`: `export const Palette: ForwardRefExoticComponent<PaletteProps & RefAttributes<HTMLDivElement>>`.
- `export interface PaletteProps extends ComponentPropsWithoutRef<"div"> { label: string; layout?: "cards" | "ramp" }`.
- Classes `.jp-palette`, `.jp-palette__item`; `data-layout="cards" | "ramp"`; CSS variable `--jp-palette-min`.
- Stylesheet `@jplimack/styles/css/palette.css`.

## Relies on
- T-0400 — `ColorSwatch` with `size="compact"` and class `.jp-color-swatch`, used in the examples and in the AC1 test.

## Contract
New public export `Palette`, `PaletteProps`; new classes and `--jp-palette-min`. Additive (`feat:`).

## Measurement
- Benchmark: `palette.css` at most 250 bytes gzipped (provisional: no evidence yet), measured after `make build` with `gzip -c packages/styles/dist/css/palette.css | wc -c`. `make pack-check` passes.
- Eval gate: None: no eval set for UI components.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flight 2026-11-29 against the tree after wave 1: `ColorSwatch` (T-0400, done) takes `color`,
`name`, `code`, `values: ReadonlyArray<{ label; value }>` and `size: "card" | "compact"`, and renders
`.jp-color-swatch` with the name in `.jp-color-swatch__name`; the scaffold renders
`<div className="jp-${slug}" data-size={size}>`, so AC1 to AC3 fail as stated; no export named
`Palette` exists yet; the four `resolved` hex pairs in step 6 match `tokens.generated.json`;
`--jp-accent-0` to `--jp-accent-950`, `--jp-chart-1` to `--jp-chart-8` and `--jp-space-1/4/6/16/24/32`
exist (`--jp-space-32` + `--jp-space-24` = 14rem, `--jp-space-16` = 4rem). `make generate` after the
scaffold rewrites the four generated files now listed in `touches`. `palette.tsx` and the three
examples typecheck against `tsconfig.base.json`.

## Build notes
1. Read: the component contract (`.claude/skills/new-component/references/contract.md`), `packages/styles/src/components/color-swatch/*` (T-0400), `packages/styles/src/components/aspect-ratio/aspect-ratio.tsx`.
2. `make -o node_modules/.install-stamp new-component NAME=palette CATEGORY=brand`. Run every make target in these notes with `-o node_modules/.install-stamp`: dependencies are already installed and the sandbox blocks the install step.
3. `palette.tsx`, server-safe (no `"use client"`, no hooks):
   ```tsx
   import { Children, type ComponentPropsWithoutRef, forwardRef, isValidElement } from "react";
   import { cx } from "../../internal/cx.ts";

   export interface PaletteProps extends ComponentPropsWithoutRef<"div"> {
     /** Accessible name of the list, e.g. "Brand colours". */
     label: string;
     /**
      * `cards` lays swatches in a responsive grid; `ramp` packs compact swatches into equal steps
      * on one line.
      * @default "cards"
      */
     layout?: "cards" | "ramp";
   }

   /** A named list of colour swatches. */
   export const Palette = forwardRef<HTMLDivElement, PaletteProps>(function Palette(
     { label, layout = "cards", className, children, ...rest },
     ref,
   ) {
     return (
       <div
         ref={ref}
         role="list"
         aria-label={label}
         className={cx("jp-palette", className)}
         data-layout={layout}
         {...rest}
       >
         {Children.toArray(children).map((child) => (
           <div
             key={isValidElement(child) ? child.key : String(child)}
             role="listitem"
             className="jp-palette__item"
           >
             {child}
           </div>
         ))}
       </div>
     );
   });
   ```
   `Children.toArray` drops `null`/`false` (AC2) and gives every element a unique key (`.0`, `.1` and so on), which the wrapper reuses; text children key on their text.
4. `palette.css`:
   - `.jp-palette { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--jp-palette-min, calc(var(--jp-space-32) + var(--jp-space-24)))), 1fr)); gap: var(--jp-space-6) var(--jp-space-4); }`
   - `.jp-palette[data-layout="ramp"] { grid-template-columns: repeat(auto-fit, minmax(var(--jp-palette-min, var(--jp-space-16)), 1fr)); gap: var(--jp-space-1); }`
   - `.jp-palette__item { min-inline-size: 0; }`
5. Meta: `name: "Palette"`, `category: "brand"`, `parts: ["Palette"]`, description "A named list of colour swatches, as a responsive grid of cards or as one ramp of equal steps.", a11y ["Announced as a list named by `label`, so screen readers give the count.", "Each child becomes a list item; pass ColorSwatch children with their values as text."], cssVars `--jp-palette-min`: "Minimum column width. Defaults to 14rem for cards and 4rem for a ramp (space tokens).", usage do ["Use `ramp` for the twelve steps of one hue, `cards` for named brand colours."], dont ["Don't mix compact and card swatches in one palette."], `related: ["ColorSwatch"]`. No playground (children are the content).
6. Examples (3). Import `ColorSwatch` from `../color-swatch/color-swatch.tsx`.
   - `BrandColours`: `<Palette label="Brand colours">` with four card swatches, values from `resolved` in `packages/styles/src/tokens/tokens.generated.json`: Ink (`color="var(--jp-color-fg)"`, `code="--jp-color-fg"`, Light `#1e1a12`, Dark `#f3ecde`), Paper (`color="var(--jp-color-bg)"`, `code="--jp-color-bg"`, Light `#faf6ee`, Dark `#1e1a12`), Signal (`color="var(--jp-color-ring)"`, `code="--jp-color-ring"`, Light `#007f7f`, Dark `#14c3c3`), Danger (`color="var(--jp-color-danger)"`, `code="--jp-color-danger"`, Light `#c52b30`, Dark `#e9504d`); each `values` is `[{ label: "Light", value: "<Light hex>" }, { label: "Dark", value: "<Dark hex>" }]` with that swatch's two hex values.
   - `AccentRamp`: module-level `const ACCENT_STEPS = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;` and `<Palette label="Accent ramp" layout="ramp">{ACCENT_STEPS.map((step) => <ColorSwatch key={step} size="compact" color={`var(--jp-accent-${step})`} name={String(step)} />)}</Palette>`.
   - `ChartColours`: module-level `const CHART_SERIES = [1, 2, 3, 4, 5, 6, 7, 8] as const;` and `<Palette label="Chart colours" layout="ramp">{CHART_SERIES.map((series) => <ColorSwatch key={series} size="compact" color={`var(--jp-chart-${series})`} name={`chart-${series}`} />)}</Palette>`.
7. Gates: `make generate`, `make typecheck`, `make test`, `make build` then the gzip command in Measurement, `make pack-check`. Do not run `make lint` or `make fmt` (the component contract forbids it in a builder's worktree); format as Biome would and report lint as not run.
8. Browser check: `make gallery`, open http://localhost:5173/#/components/palette, and switch the scheme with the `ThemeToggle` in the gallery header. In light, the `AccentRamp` example (`.jp-palette[data-layout="ramp"]`) runs from near-white at 0 to deep teal at 950 and every chip's border shows against the paper page; in dark the chip colours are the same (primitive ramp steps do not change with the scheme) and the step names and chip borders stay readable on the dark page. In both schemes, in a browser window at least 1280 px wide with preview width "Full width", the twelve steps sit on one line; at "Phone · 375" they wrap into rows of equal-width chips, and the `BrandColours` cards reflow to one column. Gaps are even and nothing overflows the preview.

## Evidence
- Built by a Sonnet builder from this specification, merged after an independent Opus review of the wave-2 diff, commit 0562cc9, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2226 passed. `make test-react18`: 2226 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: stdio and http, 10 tools. `make generate-check`: pass.
