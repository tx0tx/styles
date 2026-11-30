---
id: T-0424
title: Render the brand's social card PNG with make brand-assets
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0052
implements: []
depends_on: [T-0422, T-0423, T-0427]
awaits: []
lanes: []
touches: [tools/brand-assets-build.ts, tools/e2e/brand-assets.e2e.test.ts]
reuses: [T-0422, T-0423]
profile: ""
relates_to: [T-0416]
derived_from: "Brand-asset plan item: social/OG images (decomposed parent T-0052, removed after its split)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0422, T-0423]
---

## Outcome
`make brand-assets` writes a 1200 × 630 Open Graph image of the brand that apps can serve as their default link preview.

## Out of scope
- Per-page cards with their own headlines: apps render `SocialCard` themselves (T-0422).
- A dark variant: link previews are shown on the platform's own surface; one light card is produced (decided here).

## Acceptance criteria
- AC1. Given `buildBrandAssets(dir)`, when it runs, then `social-card.png` exists with `pngSize` 1200 × 630, and the last returned record is `{ file: "social-card.png", label: "Social card", format: "PNG", width: 1200, height: 630, bytes: <file size> }`.
- AC2. Given the written card, when pixels are read in Chromium, then the pixel at (10, 10) is opaque paper (`exportTemplatePalette("light").paper`, ±1 per channel, alpha 255), and the headline band (x 80–1120, y 280–420) contains at least one ink-dark pixel (R, G and B all below 100).
- AC3. Given the same card, when the band x 80–1120, y 450–540 (between the headline and the rule) is read, then it contains no ink-dark pixel. Positive control: AC2's probe, the same reader and threshold over the headline band, finds ink-dark pixels, so the probe tells text from paper.

## Cases not decided here
None: the card's only input is the library brand; wrapping and truncation are T-0422's (AC1, AC2 there).

## Tests to write first
All three are new `it`s at the end of T-0423's `describe("buildBrandAssets")` in `tools/e2e/brand-assets.e2e.test.ts` (vitest `e2e`), after T-0427's favicon test, reusing its `dir`, `records` and `readPixels` (async: always `await` it). Add two helpers at describe scope, before the three `it`s:
```ts
const isInk = (rgba: number[], i: number) =>
  (rgba[i] ?? 255) < 100 && (rgba[i + 1] ?? 255) < 100 && (rgba[i + 2] ?? 255) < 100;
const hasInk = (rgba: number[]) => rgba.some((_, i) => i % 4 === 0 && isInk(rgba, i));
```
Read the card inside each `it` with `const card = readFileSync(join(dir, "social-card.png"));` (not at describe scope: `dir` is only assigned in `beforeAll`).
- AC1 — "writes a 1200 × 630 social card" (sync) — asserts `expect(records.at(-1)).toEqual({ file: "social-card.png", label: "Social card", format: "PNG", width: 1200, height: 630, bytes: statSync(join(dir, "social-card.png")).size })` and `expect(pngSize(readFileSync(join(dir, "social-card.png")))).toEqual({ width: 1200, height: 630 })` — fails before: `social-card.png` is not written, so `statSync` throws `ENOENT` (and the last record is `icon-maskable-512.png`).
- AC2 — "draws the headline on paper" (async) — with `const hex = exportTemplatePalette("light").paper; const paper = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)); const [r = -1, g = -1, b = -1, a = -1] = await readPixels(card, 10, 10, 1, 1);` asserts `Math.abs(channel - (paper[index] ?? 0))` `toBeLessThanOrEqual(1)` for each of `[r, g, b].entries()`, `expect(a).toBe(255)`, and `expect(hasInk(await readPixels(card, 80, 280, 1040, 140))).toBe(true)` — fails before: `readFileSync` of `social-card.png` throws `ENOENT`.
- AC3 — "leaves the space under the headline empty" (async) — asserts `expect(hasInk(await readPixels(card, 80, 450, 1040, 90))).toBe(false)` — fails before: `readFileSync` of `social-card.png` throws `ENOENT`.

## Provides
- `social-card.png` (1200 × 630, light) in `apps/gallery/brand-assets/` and its `AssetRecord` (last).

## Relies on
- T-0427 — ordering only: `favicon.ico` and its record are already in `buildBrandAssets` when this task starts (Build notes 3 appends after everything T-0427 added), and the e2e `describe` already holds T-0427's `it("writes a three-size favicon.ico")`.
- T-0423 — `buildBrandAssets(outDir: string): Promise<AssetRecord[]>`, `rasterise(jobs: readonly RasterJob[], fontCssFile: string): Promise<Buffer[]>` (loads every declared font face before the screenshot), `FONT_CSS_FILE`, `exportTemplatePalette(scheme: Scheme): TemplatePalette`, `pngSize`, `AssetRecord`, and the e2e `describe` with `dir`, `records` and `readPixels`.
- T-0422 — `SocialCard`, `SOCIAL_CARD_WIDTH`, `SOCIAL_CARD_HEIGHT`.

## Contract
None: build tooling only.

## Measurement
- Benchmark: `social-card.png` under 150 kB, read from its record's `bytes` (the pre-flight render was 30,858 bytes by `ls -l apps/gallery/brand-assets/social-card.png`; Open Graph consumers accept several MB).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: T-0423 (the icon loop in `buildBrandAssets` and its e2e tests).
- Pre-flighted 2026-11-29 against the code after wave 3: Build notes 2–3 applied to a scratch copy (on top of T-0427's step) typecheck under `tools/tsconfig.json`, and AC1–AC3 pass in vitest `e2e` (unsandboxed). The tagline wraps to two lines (baselines y 340 and 424, descenders end near y 442), so the y 450–540 band is empty and the rule and accent bar sit at y 556–564. The rendered card was 30.9 kB.
- Order: T-0427 lands before this task and T-0425 after it (edges), so the card step is appended at the very end of the callback with no zip step present yet.

## Build notes
1. Read `tools/brand-assets-build.ts` (T-0423 plus T-0427's favicon step), `packages/styles/src/brand/templates.tsx` (T-0422), `packages/styles/src/tokens/definitions.ts` (`FONTS`, a `Record<string, ScalarToken>`).
2. Edits to `tools/brand-assets-build.ts`, as T-0427 left it:
   - Imports: add `import { FONTS } from "../packages/styles/src/tokens/definitions.ts";` directly above the `./brand-palette.ts` import (plain TS, Node loads it; `FONTS` is a `Record<string, ScalarToken>`).
   - Replace the templates load's destructuring `const { AppIcon, ICON_PADDING } = (await load(` with `const { AppIcon, ICON_PADDING, SOCIAL_CARD_HEIGHT, SOCIAL_CARD_WIDTH, SocialCard } = (await load(`; the rest of that statement stays.
3. Replace the final `return records;` inside the `withSsrModules` callback with this block (the card gets its own `rasterise` call so its job index is never shared):
   ```ts
   const fontFamily = FONTS["font-sans"]?.value;
   if (!fontFamily) throw new Error("brand-assets: token font-sans is missing");
   const cardSvg = renderToStaticMarkup(
     createElement(SocialCard, { brand, palette: exportTemplatePalette("light"), fontFamily }),
   );
   const [card] = await rasterise(
     [{ svg: cardSvg, width: SOCIAL_CARD_WIDTH, height: SOCIAL_CARD_HEIGHT }],
     FONT_CSS_FILE,
   );
   if (!card) throw new Error("brand-assets: no image for social-card.png");
   const cardSize = pngSize(card);
   if (cardSize.width !== SOCIAL_CARD_WIDTH || cardSize.height !== SOCIAL_CARD_HEIGHT)
     throw new Error(
       `brand-assets: social-card.png is ${cardSize.width}×${cardSize.height}, expected ${SOCIAL_CARD_WIDTH}×${SOCIAL_CARD_HEIGHT}`,
     );
   writeFileSync(join(outDir, "social-card.png"), card);
   records.push({
     file: "social-card.png",
     label: "Social card",
     format: "PNG",
     width: SOCIAL_CARD_WIDTH,
     height: SOCIAL_CARD_HEIGHT,
     bytes: card.length,
   });
   return records;
   ```
   `font-sans`'s value starts `"Inter Tight Variable"`, the family `FONT_CSS_FILE` declares, so the rasteriser loads it; the component's default `var(--jp-font-display)` would not resolve because the raster page loads no token CSS.
4. Gates: `make typecheck`, `make test`, `make test-e2e FILTER=brand-assets` (Chromium launches only outside the sandbox: run it unsandboxed), `make lint` (unsandboxed). When an unsandboxed run is refused, report AC1, AC2 and AC3 as not run.
5. Visual check after `make brand-assets` (unsandboxed): open `apps/gallery/brand-assets/social-card.png` with the Read tool (it shows images): the "JP" mark and "JPlimack" wordmark top left at x 80; the headline in bold, tightly spaced Inter Tight with its first line ending near x 875 (the pre-flight render; a system fallback font runs visibly wider), on two lines ("Software that stays out of" / "your way."), left-aligned with the lockup; one thin light rule across the card near the bottom with a short, thicker bar at its left end; no gradient, shadow or glow. The card is light only (Out of scope), so there is no dark check.

## Evidence
- Built by a Haiku builder from this specification, commit e6b75ea, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-e2e`: 8 passed (3 new). `social-card.png` is 30,858 bytes, under 150 kB.
- The visual check was not run: the owner asked to stop browser testing.
