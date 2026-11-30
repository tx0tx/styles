---
id: T-0400
title: Add the ColorSwatch brand component
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/components/color-swatch, packages/styles/manifest.generated.json, packages/styles/src/components/index.generated.ts, packages/styles/src/styles.generated.css]
reuses: []
profile: ""
relates_to: []
derived_from: "E-006 (brand components for the brand book) — ColorSwatch; replaces Swatch and .g-chip in apps/gallery/src/pages/brand-pages.tsx"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
An app can show one colour as a chip with its name, token, resolved values and usage, using `<ColorSwatch>` from `@jplimack/styles`.

## Out of scope
- Grouping swatches into a grid or ramp: `Palette`, T-0401.
- Resolving a token to hex: the caller passes resolved values (the gallery computes them with `oklchToHex(resolveSemantic(...))`); replacing the gallery's ad-hoc swatches: T-0407.
- Copy-to-clipboard on the code: not planned.

## Acceptance criteria
- AC1. Given `<ColorSwatch color="var(--jp-color-fg)" name="Ink" />`, when it renders, then the element `.jp-color-swatch__chip` has the inline custom property `--jp-color-swatch-value: var(--jp-color-fg)`, carries `aria-hidden="true"`, and the text "Ink" is in `.jp-color-swatch__name`.
- AC2. Given `values={[{ label: "Light", value: "#1c1a17" }, { label: "Dark", value: "#f3efe6" }]}`, when it renders, then a `<dl class="jp-color-swatch__values">` holds two `<dt>`/`<dd>` pairs in that order ("Light" → "#1c1a17", "Dark" → "#f3efe6").
- AC3. Given no `values`, no `code` and no `usage` (and again given `values={[]}`), when it renders, then the root contains no `dl`, no `code` and no `p` element. Positive control: the AC2 render, through the same `container.querySelector` calls, finds the `dl`; adding `code="--jp-color-fg"` and `usage="Body text"` finds the `code` and the `p`.

## Cases not decided here
- `values` given as an empty array: treated as absent (no `dl`), decided by AC3 (its second render).
- Two values with the same label: rendered as given; keys use `${label}-${index}` so React does not warn. No criterion needed beyond AC2.
- An invalid CSS colour string: the browser ignores the declaration and the chip shows no fill; not validated (a UI library cannot parse every CSS colour). None further.

## Tests to write first
- AC1 — "puts the colour on the chip as a custom property" — `packages/styles/src/components/color-swatch/color-swatch.test.tsx` (vitest project `styles`; write this one first) — renders `<ColorSwatch color="var(--jp-color-fg)" name="Ink" />`, takes `const chip = container.querySelector<HTMLElement>(".jp-color-swatch__chip")`, and asserts `chip?.style.getPropertyValue("--jp-color-swatch-value")` equals `"var(--jp-color-fg)"`, `chip?.getAttribute("aria-hidden")` equals `"true"`, and `container.querySelector(".jp-color-swatch__name")?.textContent` equals `"Ink"` — fails before the work because the scaffold renders a bare div, so `chip` is null.
- AC2 — "lists each resolved value as a term and description" — same file — renders with the AC2 `values`, and asserts `Array.from(container.querySelectorAll(".jp-color-swatch__values dt"), (el) => el.textContent)` equals `["Light", "Dark"]` and the same for `dd` equals `["#1c1a17", "#f3efe6"]` — fails before the work because the scaffold ignores `values` (both arrays are `[]`).
- AC3 — "omits the values list, code and usage when they are not given" — same file — asserts `container.querySelector("dl")`, `querySelector("code")` and `querySelector("p")` are each `null` for the bare render and for `values={[]}`; positive control in the same test: with the AC2 `values` plus `code="--jp-color-fg"` and `usage="Body text"`, the same three queries are non-null — fails before the work because the scaffold renders none of them, so the positive-control assertions fail.

## Provides
- `ColorSwatch` from `@jplimack/styles` (main entry, via `packages/styles/src/components/color-swatch/index.ts` and the generated index): `export const ColorSwatch: ForwardRefExoticComponent<ColorSwatchProps & RefAttributes<HTMLDivElement>>`.
- `export interface ColorSwatchProps extends Omit<ComponentPropsWithoutRef<"div">, "color"> { color: string; name: string; code?: string; values?: ReadonlyArray<ColorSwatchValue>; usage?: string; size?: "card" | "compact" }`.
- `export interface ColorSwatchValue { label: string; value: string }`.
- CSS class contract: `.jp-color-swatch`, `.jp-color-swatch__chip`, `.jp-color-swatch__name`, `.jp-color-swatch__code`, `.jp-color-swatch__values`, `.jp-color-swatch__usage`; `data-size="card" | "compact"`.
- CSS variables: `--jp-color-swatch-value` (set from `color`), `--jp-color-swatch-height`, `--jp-color-swatch-radius`.
- Stylesheet `@jplimack/styles/css/color-swatch.css`.

## Relies on
None: builds only on `internal/cx.ts` and `internal/layout-style.ts` (`withCustomProperties`), which exist.

## Contract
New public export `ColorSwatch`, `ColorSwatchProps`, `ColorSwatchValue`; new class names and CSS variables above. Additive only, no breaking change (`feat:`).

## Measurement
- Benchmark: `color-swatch.css` is at most 400 bytes gzipped (provisional: no evidence yet), measured after `make build` with `gzip -c packages/styles/dist/css/color-swatch.css | wc -c`; `make pack-check` must pass, which enforces the main stylesheet's 40,000-byte budget (headroom is D-010's question).
- Eval gate: None: no eval set for UI components.

## Telemetry
None: a UI library emits none.

## Fixtures
None: tests and examples use literal props.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `packages/styles/src/components/aspect-ratio/*` (server-safe component with a custom property set from a prop). Preflight 2026-11-29: the component, example and test snippets were typechecked against `tsconfig.base.json` (tsc 7.0.2) and the AC1 and AC2 assertions run in jsdom against a scratch build of the markup in Build notes 3. `related` names `Palette`, which T-0401 (depending on this task) adds; until it lands the gallery's Related link for it has no page.

## Build notes
1. Read first: `.claude/skills/new-component/references/contract.md`, `packages/styles/src/components/aspect-ratio/aspect-ratio.tsx` (the `withCustomProperties` pattern for a custom property set from a prop), `packages/styles/src/components/badge/*` (a server-safe component), `packages/styles/src/components/logo/logo.meta.ts` (category `brand`).
2. `ls packages/styles/src/components` (no `color-swatch` yet), then `make -o node_modules/.install-stamp new-component NAME=color-swatch CATEGORY=brand`. Run every make target in these notes with `-o node_modules/.install-stamp`: dependencies are already installed and the sandbox blocks the install step.
3. `color-swatch.tsx`: server-safe (no `"use client"`, no hooks, no `useDefaults`). `forwardRef<HTMLDivElement, ColorSwatchProps>`. Defaults: `size = "card"`. Markup:
   Destructure `{ color, name, code, values, usage, size = "card", className, ...rest }`; the caller's `style` stays in `rest` and lands on the root.
   ```tsx
   <div ref={ref} className={cx("jp-color-swatch", className)} data-size={size} {...rest}>
     <div className="jp-color-swatch__chip" aria-hidden="true"
          style={withCustomProperties({ "--jp-color-swatch-value": color }, undefined)} />
     <div className="jp-color-swatch__body">
       <span className="jp-color-swatch__name">{name}</span>
       {code ? <code className="jp-color-swatch__code">{code}</code> : null}
       {values && values.length > 0 ? (
         <dl className="jp-color-swatch__values">
           {values.map((entry, index) => (
             <div key={`${entry.label}-${index}`}><dt>{entry.label}</dt><dd><code>{entry.value}</code></dd></div>
           ))}
         </dl>
       ) : null}
       {usage ? <p className="jp-color-swatch__usage">{usage}</p> : null}
     </div>
   </div>
   ```
   JSDoc every prop (texts: `color` "Any CSS colour for the chip: a token reference such as `var(--jp-color-accent)` or a literal such as `#1c1a17`."; `name` "The colour's name, e.g. \"Ink\"."; `code` "Token or code shown in monospace, e.g. `--jp-color-fg`."; `values` "Resolved values listed under the name, e.g. one per colour scheme."; `usage` "What the colour means and where it appears."; `size` "`card` shows a tall chip above the text; `compact` a short chip for ramp steps." with `@default "card"`). Component JSDoc: "One colour shown as a chip with its name, token and values."
4. `color-swatch.css` (logical properties, tokens only, no gradients):
   - `.jp-color-swatch { display: grid; align-content: start; gap: var(--jp-space-2); color: var(--jp-color-fg); font-family: var(--jp-font-sans); font-size: var(--jp-text-sm); line-height: var(--jp-leading-sm); }`
   - `.jp-color-swatch__chip { block-size: var(--jp-color-swatch-height, var(--jp-space-20)); border: var(--jp-border-width) solid var(--jp-color-border); border-radius: var(--jp-color-swatch-radius, var(--jp-radius-md)); background: var(--jp-color-swatch-value); }`
   - `[data-size="compact"]`: root `gap: var(--jp-space-1); font-size: var(--jp-text-xs); line-height: var(--jp-leading-xs);` chip `block-size: var(--jp-color-swatch-height, var(--jp-space-12)); border-radius: var(--jp-color-swatch-radius, var(--jp-radius-sm));`
   - `__body { display: grid; gap: var(--jp-space-1); min-inline-size: 0; }`, `__name { font-weight: var(--jp-weight-label); }`, `__code, __values code { font-family: var(--jp-font-mono); font-size: var(--jp-text-xs); color: var(--jp-color-fg-muted); overflow-wrap: anywhere; }`, `__values { display: grid; gap: var(--jp-space-0-5); margin: 0; }`, `__values > div { display: flex; gap: var(--jp-space-2); }`, `__values dt { color: var(--jp-color-fg-muted); }`, `__values dd { margin: 0; }`, `__usage { margin: 0; color: var(--jp-color-fg-muted); }`.
   - `@media (forced-colors: active) { .jp-color-swatch__chip { forced-color-adjust: none; } }` (the chip is the content; forced colours would erase it).
5. `color-swatch.meta.ts`: `name: "ColorSwatch"`, `category: "brand"`, `parts: ["ColorSwatch"]`, description "One colour as a chip with its name, token, resolved values and usage. Use it in brand books and token docs; group several with Palette.", a11y: ["The chip is decorative (`aria-hidden`); the name, code and values carry the information as text.", "Pass resolved values as text so they are read and can be copied; colour alone conveys nothing to a screen reader.", "In forced-colours mode the chip keeps its real colour (`forced-color-adjust: none`)."], `cssVars` (copy the aspect-ratio wording style): `--jp-color-swatch-value` "The chip colour. Set by the `color` prop.", `--jp-color-swatch-height` "Chip height. Defaults to --jp-space-20, or --jp-space-12 when compact.", `--jp-color-swatch-radius` "Chip corner radius. Defaults to --jp-radius-md, or --jp-radius-sm when compact."; usage do ["Pass the token as `color` (`var(--jp-color-accent)`) so the chip follows light, dark and custom themes."], dont ["Don't use a swatch as a colour picker; it is not interactive."]; `related: ["Palette", "Logo"]`; `playground: { props: { color: "var(--jp-color-accent)", name: "Accent", code: "--jp-color-accent", style: { maxWidth: "14rem" } } }`.
6. `color-swatch.examples.tsx` (4 examples, no props, realistic content): `BrandColour` (`color="var(--jp-color-fg)" name="Ink" code="--jp-color-fg" values={[{ label: "Light", value: "#1e1a12" }, { label: "Dark", value: "#f3ecde" }]}` and `usage="Body text, headings, the primary button, links and the logo mark. Ink is the brand's main colour."`; the hex values are `color-fg`'s `resolved` entry in `packages/styles/src/tokens/tokens.generated.json`), `TokenOnly` (`color="var(--jp-color-bg)" name="Paper" code="--jp-color-bg"`, nothing else), `Compact` (three `size="compact"` swatches side by side in a `<div style={{ display: "flex", gap: "var(--jp-space-3)" }}>`, rendered as `{[300, 500, 700].map((step) => (<ColorSwatch key={step} size="compact" color={`var(--jp-accent-${step})`} name={String(step)} code={`--jp-accent-${step}`} />))}`; a ramp is the one place a primitive step is the content, not styling), `StatusColour` (`color="var(--jp-color-danger)" name="Danger" code="--jp-color-danger" values={[{ label: "Light", value: "#c52b30" }, { label: "Dark", value: "#e9504d" }]} usage="Errors, losses and destructive actions."`). Hex values in examples are display text, not styling.
7. `index.ts`: `export { ColorSwatch, type ColorSwatchProps, type ColorSwatchValue } from "./color-swatch.tsx";`
8. Gates: `make generate`, `make typecheck`, `make test`, `make build` then the gzip command in Measurement, `make pack-check`. Do not run `make lint` or `make fmt` (the component contract forbids it in a builder's worktree); format as Biome would and report lint as not run. The three generated files in `touches` (`manifest.generated.json`, `components/index.generated.ts`, `styles.generated.css`) are also rewritten by the other brand-component tasks built in parallel (T-0400, T-0402, T-0403, T-0404, T-0405, T-0406); never merge them by hand: after rebasing onto main, run `make -o node_modules/.install-stamp generate` and keep its output.
9. Browser check: `make gallery`, open http://localhost:5173/#/components/color-swatch and switch the scheme with the `ThemeToggle` in the gallery header. Look at the `TokenOnly` example's chip (`.jp-color-swatch__chip`): in light it is warm off-white (`#faf6ee`) and in dark near-black (`#1e1a12`), and in both its 1 px border is visible against the page. The `BrandColour` chip is near-black in light and off-white in dark. With the preview width set to "Phone · 375", the `--jp-color-fg` code wraps inside the card instead of overflowing, and the three `Compact` chips sit side by side in one row. No gradients or shadows in either scheme.
10. Pitfalls: the generated axe suite runs every example (keep `dl` children valid: only `div` wrapping `dt`+`dd`); `color` must be omitted from the div props (`Omit<ComponentPropsWithoutRef<"div">, "color">`) or TypeScript rejects the interface; `exactOptionalPropertyTypes` means you must not pass `values={undefined}` explicitly.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
