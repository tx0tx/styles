---
id: T-0422
title: Draw social cards and app icons from a brand as SVG templates
kind: library
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/brand/templates.tsx, packages/styles/src/brand/templates.test.tsx, packages/styles/src/brand/index.ts]
reuses: []
profile: ""
relates_to: [T-0416]
derived_from: "E-006 (the asset pipeline produces favicons and social images) and the Applications page previews (T-0416): both need the same artwork, so it is built once"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
Any code holding a `Brand` can render its Open Graph card and its square app icon as SVG React elements, in the browser or on the server.

## Out of scope
- Rasterising to PNG or ICO: T-0423 (icons), T-0424 (social card).
- Showing them in the brand book: T-0416.
- Per-page OG images for apps (dynamic titles at request time): apps can call `SocialCard` themselves; no route helper is planned.

## Callers
- T-0416 (gallery Applications page) — needs `SocialCard` with the live theme palette (default) and `AppIcon` at several sizes and paddings for previews.
- T-0423 and T-0424 (`make brand-assets`) — need both with concrete hex palettes and a concrete font stack, rendered by `renderToStaticMarkup`, at exact pixel sizes.

## Acceptance criteria
- AC1. Given `<SocialCard brand={jplimack} />` rendered with `renderToStaticMarkup`, then the root `svg` has `viewBox="0 0 1200 630"`, `width="1200"` and `height="630"`, its first child is a `rect` with `fill="var(--jp-color-bg)"`, and the headline (the root's direct-child `text` that holds `tspan`s) has the `tspan` texts `["Software that stays out of", "your way."]` (`jplimack.tagline` wrapped at 26 characters).
- AC2. Given `title="Tokens, components and a brand book that keep every app looking like one product in light and dark on every screen size we ship"` (127 characters), when it renders, then the headline `tspan` texts are exactly `["Tokens, components and a", "brand book that keep every", "app looking like one…"]`. Given `title="Supercalifragilisticexpialidocious and more"`, they are `["Supercalifragilisticexpialidocious", "and more"]` (a word longer than 26 characters takes a line alone, unbroken). Given `title=""`, there are no `tspan`s.
- AC3. Given `eyebrow="Docs"`, when `SocialCard` renders, then the root has two direct-child `text` elements and the first one's text is `Docs`. Positive control for the absent case: without `eyebrow` the root has exactly one direct-child `text` (the headline), and the eyebrow render in the same test finds two.
- AC4. Given `<AppIcon brand={jplimack} size={180} padding={0.12} background="#f6f3ec" />`, when rendered, then the root `svg` has `width="180"`, `height="180"`, `viewBox="0 0 180 180"`, its first child is a `rect` with `width="180" height="180" fill="#f6f3ec"`, and the nested mark `svg` has `x="21.6" y="21.6" width="136.8" height="136.8"`. Given `<AppIcon brand={jplimack} size={512} padding={0.22} />` (the maskable icon, `ICON_PADDING.maskable`), the nested mark `svg` has `x="112.64" y="112.64" width="286.72" height="286.72"`. Geometry is rounded to two decimals, so these strings are exact (T-0416 relies on them). Given the 180 render without `background`, the root's first child is the nested `svg` and the root has no `rect` child (positive control: the first render has one).
- AC5. Given `padding={-0.1}` or `padding={0.5}`, when `AppIcon` renders, then it throws `RangeError("AppIcon padding must be between 0 and 0.4")`; `padding={0}` and `padding={0.4}` render. Given a brand with no `mark` logo, `AppIcon` throws `Error('brand "JPlimack" has no "mark" logo')` while `SocialCard` still renders (it draws the `primary` logo); given a brand with only a `wordmark` logo, `SocialCard` throws the same error.

## Cases not decided here
- Right-to-left titles: not handled (SVG text anchors are start-aligned); no brand needs it today, and no task plans it.
- Text measurement: wrapping counts characters, not rendered widths; at `TITLE_SIZE` 72 a 26-character line fits the 1040-unit text column for Latin text in the display face (T-0424's visual check confirms it for the library brand).

## Tests to write first
Every test is in `packages/styles/src/brand/templates.test.tsx` (vitest `styles`, jsdom). Parse each render with `const root = new DOMParser().parseFromString(renderToStaticMarkup(element), "image/svg+xml").documentElement;`; headline texts are `[...root.querySelectorAll(":scope > text tspan")].map((node) => node.textContent)` (`:scope >` keeps the lockup's own wordmark `text` out). Each fails before because `./templates.tsx` does not exist.
- AC1 — "draws the brand tagline as a 1200 × 630 card" — asserts `root.getAttribute("viewBox")` is `"0 0 1200 630"`, `width` `"1200"`, `height` `"630"`, `root.firstElementChild?.tagName` is `"rect"` with `fill` `"var(--jp-color-bg)"`, and the headline texts equal `["Software that stays out of", "your way."]`.
- AC2 — "wraps and truncates long headlines" — asserts the three exact arrays in AC2 for the three titles.
- AC3 — "shows the eyebrow only when given" — asserts `root.querySelectorAll(":scope > text").length` is `2` and the first's `textContent` is `"Docs"` with `eyebrow="Docs"`, and `1` without it.
- AC4 — "insets the mark by the padding" — asserts the root's `width`, `height`, `viewBox`, the first child `rect`'s `width` `"180"`, `height` `"180"`, `fill` `"#f6f3ec"`, the nested `root.querySelector(":scope > svg")` attributes `x` `"21.6"`, `y` `"21.6"`, `width` `"136.8"`, `height` `"136.8"`; for `size={512} padding={0.22}` the nested `svg` has `x` `"112.64"`, `y` `"112.64"`, `width` `"286.72"`, `height` `"286.72"`; and without `background`, `root.querySelector(":scope > rect")` is `null` and `root.firstElementChild?.tagName` is `"svg"`.
- AC5 — "rejects padding outside 0 to 0.4" and "names the missing logo" — asserts `renderToStaticMarkup(<AppIcon brand={jplimack} size={32} padding={-0.1} />)` and `padding={0.5}` throw `new RangeError("AppIcon padding must be between 0 and 0.4")`, `padding={0}` and `padding={0.4}` do not throw; with `const noMark = { ...jplimack, logos: jplimack.logos.filter((logo) => logo.variant !== "mark") }`, `AppIcon` throws `'brand "JPlimack" has no "mark" logo'` and `SocialCard` does not throw; with `const wordmarkOnly = { ...jplimack, logos: jplimack.logos.filter((logo) => logo.variant === "wordmark") }`, `SocialCard` throws the same message.

## Provides
From `@jplimack/styles/brand` (`packages/styles/src/brand/index.ts` re-exports `packages/styles/src/brand/templates.tsx`):
- `export const SOCIAL_CARD_WIDTH = 1200;` `export const SOCIAL_CARD_HEIGHT = 630;`
- `export interface TemplatePalette extends LogoPalette { paper: string; muted: string; line: string }`
- `export const THEME_TEMPLATE_PALETTE: TemplatePalette` = `{ ...THEME_PALETTE, paper: "var(--jp-color-bg)", muted: "var(--jp-color-fg-muted)", line: "var(--jp-color-border)" }`
- `export interface SocialCardProps extends Omit<SVGProps<SVGSVGElement>, "children"> { brand: Brand; title?: string; eyebrow?: string; palette?: TemplatePalette; fontFamily?: string }`
- `export function SocialCard(props: SocialCardProps): ReactElement` — 1200×630, headline wrapped at 26 characters, at most 3 lines, the third ending with `…` whenever lines were dropped (AC1, AC2).
- `export interface AppIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> { brand: Brand; size: number; padding?: number; background?: string; palette?: LogoPalette }`
- `export function AppIcon(props: AppIconProps): ReactElement` — square, mark inset by `size × padding` on every side, rounded to two decimals, so `size={180} padding={0.12}` gives `x="21.6"` and `size={512} padding={0.22}` gives `x="112.64"` (AC4); throws on padding outside [0, 0.4] (AC5).
- `export const ICON_PADDING = { touch: 0.12, maskable: 0.22 } as const;` — recommended padding for iOS touch icons and Android maskable icons (0.22 keeps the mark inside the maskable 80% safe circle). The gallery previews (T-0416) and the pipeline (T-0423) both read it, so they cannot drift.

## Relies on
None: builds on `Brand`, `LogoPalette`, `THEME_PALETTE` in `packages/styles/src/brand/define.ts` and `jplimack` in `packages/styles/src/brand/jplimack.ts` (all exist).

## Contract
`@jplimack/styles/brand` gains `SocialCard`, `AppIcon`, their props types, `ICON_PADDING`, `TemplatePalette`, `THEME_TEMPLATE_PALETTE`, `SOCIAL_CARD_WIDTH`, `SOCIAL_CARD_HEIGHT`. Additive (`feat:`).

## Measurement
- Benchmark: None: rendered once per asset or preview.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`jplimack` (`packages/styles/src/brand/jplimack.ts`) and two copies built inline in the test: `noMark` (every logo but the mark) and `wordmarkOnly` (AC5).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Preflight 2026-11-29: Build notes 3 to 5 were written out as `templates.tsx` in a scratch copy, typechecked against `tsconfig.base.json` (tsc 7.0.2), and the AC1, AC2, AC3, AC4 and AC5 assertions ran in jsdom against it and passed, including the exact `21.6`, `136.8`, `112.64` and `286.72` strings and the 127-character title. Exemplar: `packages/styles/src/brand/jplimack-logos.tsx` (server-safe SVG artwork spreading `SVGProps`); this is the first brand template.

## Build notes
1. Open `packages/styles/src/brand/define.ts`, `jplimack-logos.tsx` (how artwork spreads `SVGProps` onto its `svg`, so it can be nested with `x`, `y`, `width`, `height`), `index.ts`, and `packages/styles/src/components/logo/logo.tsx` (the missing-logo error wording).
2. `templates.tsx` (no `"use client"`; pure render). Constants with names: `SOCIAL_CARD_WIDTH = 1200`, `SOCIAL_CARD_HEIGHT = 630`, `CARD_MARGIN = 80`, `LOCKUP_Y = 72`, `LOCKUP_HEIGHT = 64`, `EYEBROW_Y = 300`, `EYEBROW_SIZE = 28`, `TITLE_SIZE = 72`, `TITLE_LINE_HEIGHT = 84`, `TITLE_TOP_WITH_EYEBROW = 380`, `TITLE_TOP = 340`, `RULE_Y = 560`, `ACCENT_BAR_WIDTH = 96`, `ACCENT_BAR_HEIGHT = 8`, `MAX_TITLE_CHARS = 26`, `MAX_TITLE_LINES = 3`, `MAX_ICON_PADDING = 0.4`, `ELLIPSIS = "…"`.
3. Wrap (module-private function `wrapTitle(text: string): string[]`):
   ```ts
   function wrapTitle(text: string): string[] {
     const lines: string[] = [];
     let line = "";
     for (const word of text.split(/\s+/).filter((part) => part !== "")) {
       if (line === "") line = word;
       else if (line.length + 1 + word.length <= MAX_TITLE_CHARS) line = `${line} ${word}`;
       else {
         lines.push(line);
         line = word;
       }
     }
     if (line !== "") lines.push(line);
     if (lines.length <= MAX_TITLE_LINES) return lines;
     const kept = lines.slice(0, MAX_TITLE_LINES);
     const last = kept[MAX_TITLE_LINES - 1] ?? "";
     kept[MAX_TITLE_LINES - 1] = `${last.slice(0, MAX_TITLE_CHARS - 1).trimEnd()}${ELLIPSIS}`;
     return kept;
   }
   ```
4. `SocialCard`: `const logo = brand.logos.find((l) => l.variant === "primary") ?? brand.logos.find((l) => l.variant === "mark");` when neither exists, `throw new Error(`brand "${brand.name}" has no "mark" logo`)`. `const top = eyebrow === undefined ? TITLE_TOP : TITLE_TOP_WITH_EYEBROW;` Markup, in order: `rect` (width/height of the card, `fill={palette.paper}`); `<logo.Artwork x={CARD_MARGIN} y={LOCKUP_Y} width={SOCIAL_CARD_WIDTH - 2 * CARD_MARGIN} height={LOCKUP_HEIGHT} preserveAspectRatio="xMinYMid meet" palette={palette} />`; the eyebrow `{eyebrow === undefined ? null : (<text x={CARD_MARGIN} y={EYEBROW_Y} fill={palette.muted} fontFamily={fontFamily} fontSize={EYEBROW_SIZE} fontWeight={600} letterSpacing="0.06em">{eyebrow}</text>)}`; headline `<text x={CARD_MARGIN} y={top} fill={palette.ink} fontFamily={fontFamily} fontSize={TITLE_SIZE} fontWeight={700} letterSpacing="-0.03em">` with one `<tspan x={CARD_MARGIN} dy={index === 0 ? 0 : TITLE_LINE_HEIGHT}>` per line with `key={`${index}-${line}`}`; `line` element `x1={CARD_MARGIN} x2={SOCIAL_CARD_WIDTH - CARD_MARGIN} y1={RULE_Y} y2={RULE_Y} stroke={palette.line} strokeWidth={2}`; accent bar `rect x={CARD_MARGIN} y={RULE_Y - ACCENT_BAR_HEIGHT / 2} width={ACCENT_BAR_WIDTH} height={ACCENT_BAR_HEIGHT} fill={palette.accent}`. Root: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width={SOCIAL_CARD_WIDTH} height={SOCIAL_CARD_HEIGHT} {...rest}>`. Defaults: `title = brand.tagline`, `palette = THEME_TEMPLATE_PALETTE`, `fontFamily = "var(--jp-font-display)"`. No gradients, filters or shadows.
5. `AppIcon`: defaults `padding = 0`, `palette = THEME_PALETTE`. Validate padding first (`if (padding < 0 || padding > MAX_ICON_PADDING) throw new RangeError("AppIcon padding must be between 0 and 0.4");`), then find the mark (`const mark = brand.logos.find((logo) => logo.variant === "mark"); if (!mark) throw new Error(`brand "${brand.name}" has no "mark" logo`);`). Always round computed geometry to two decimals with a named constant: `const PRECISION = 100;` `const inset = Math.round(size * padding * PRECISION) / PRECISION;` `const inner = Math.round((size - 2 * inset) * PRECISION) / PRECISION;`. 180 × 0.12 prints `21.599999999999998` in JavaScript; rounded it is `21.6` (inner `136.8`); 512 × 0.22 rounds to `112.64` (inner `286.72`). These exact attribute strings are asserted in AC4 and relied on by T-0416. Markup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${size} ${size}`} width={size} height={size} {...rest}>{background === undefined ? null : <rect width={size} height={size} fill={background} />}<mark.Artwork x={inset} y={inset} width={inner} height={inner} palette={palette} /></svg>`.
6. Both root `svg`s need the same `// biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller` comment as `jplimack-logos.tsx`. JSDoc each exported item and each prop.
7. `index.ts`: add `export { AppIcon, type AppIconProps, ICON_PADDING, SOCIAL_CARD_HEIGHT, SOCIAL_CARD_WIDTH, SocialCard, type SocialCardProps, type TemplatePalette, THEME_TEMPLATE_PALETTE } from "./templates.tsx";` (sorted as Biome sorts).
8. Gates: `make generate` (brand.generated.json must be unchanged: these are not brand data), `make typecheck`, `make test`, `make pack-check` (the `./brand` entry gains exports; attw must still pass), then `make lint`, which needs an unsandboxed run; if that run is refused, report lint as not run and finish with the other gates.
9. Browser check: None in this task. No route shows the templates until T-0416 adds the Applications page previews, which carry the light and dark check; this task's geometry and line breaks are proven by the AC1, AC2 and AC4 assertions.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
