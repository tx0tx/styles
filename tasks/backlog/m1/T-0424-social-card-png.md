---
id: T-0424
title: Render the brand's social card PNG with make brand-assets
kind: feature
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0052
implements: []
depends_on: [T-0423, T-0422]
awaits: []
lanes: []
touches: [tools/brand-assets-build.ts, tools/e2e/brand-assets.e2e.test.ts]
reuses: [T-0422, T-0423]
profile: ""
relates_to: [T-0416]
derived_from: "Brand-asset plan item: social/OG images (decomposed parent T-0052, removed after its split)"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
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
All three go inside T-0423's `describe("buildBrandAssets")` in `tools/e2e/brand-assets.e2e.test.ts` (vitest `e2e`), reusing its `dir`, `records` and `readPixels`. `const isInk = (rgba: number[], i: number) => (rgba[i] ?? 255) < 100 && (rgba[i + 1] ?? 255) < 100 && (rgba[i + 2] ?? 255) < 100;` checks pixel `i / 4`, and `const card = readFileSync(join(dir, "social-card.png"));`.
- AC1 — "writes a 1200 × 630 social card" — asserts `records.at(-1)` deep-equals `{ file: "social-card.png", label: "Social card", format: "PNG", width: 1200, height: 630, bytes: statSync(join(dir, "social-card.png")).size }` and `pngSize(readFileSync(join(dir, "social-card.png")))` equals `{ width: 1200, height: 630 }` — fails before: there is no `social-card.png` record.
- AC2 — "draws the headline on paper" — `readPixels(card, 10, 10, 1, 1)` is within 1 of the paper channels with alpha `255`; `readPixels(card, 80, 280, 1040, 140)` has at least one index `i` (step 4) where `isInk` is true — fails before: `social-card.png` does not exist.
- AC3 — "leaves the space under the headline empty" — `readPixels(card, 80, 450, 1040, 90)` has no index where `isInk` is true — fails before: `social-card.png` does not exist, so the read throws.

## Provides
- `social-card.png` (1200 × 630, light) in `apps/gallery/brand-assets/` and its `AssetRecord` (last).

## Relies on
- T-0423 — `buildBrandAssets(outDir: string): Promise<AssetRecord[]>`, `rasterise(jobs: readonly RasterJob[], fontCssFile: string): Promise<Buffer[]>` (loads every declared font face before the screenshot), `FONT_CSS_FILE`, `exportTemplatePalette(scheme: Scheme): TemplatePalette`, `pngSize`, `AssetRecord`, and the e2e `describe` with `dir`, `records` and `readPixels`.
- T-0422 — `SocialCard`, `SOCIAL_CARD_WIDTH`, `SOCIAL_CARD_HEIGHT`.

## Contract
None: build tooling only.

## Measurement
- Benchmark: `social-card.png` under 150 kB (provisional: no evidence yet; Open Graph consumers accept up to several MB).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold. Exemplar: T-0423 (the icon loop in `buildBrandAssets` and its e2e tests).

## Build notes
1. Read `tools/brand-assets-build.ts` (T-0423 and whatever later tasks added), `packages/styles/src/brand/templates.tsx` (T-0422), `packages/styles/src/tokens/definitions.ts` (`FONTS`, a `Record<string, ScalarToken>`).
2. In `buildBrandAssets`, extend T-0423's templates load to `const { AppIcon, ICON_PADDING, SOCIAL_CARD_HEIGHT, SOCIAL_CARD_WIDTH, SocialCard } = (await load(join(SRC_DIR, "brand/templates.tsx"))) as typeof import("../packages/styles/src/brand/templates.tsx");`. Add `import { FONTS } from "../packages/styles/src/tokens/definitions.ts";` (plain TS, Node can load it). `noUncheckedIndexedAccess` makes the lookup optional, so: `const fontFamily = FONTS["font-sans"]?.value; if (!fontFamily) throw new Error("brand-assets: token font-sans is missing");`. Its value starts `"Inter Tight Variable"`, the family `FONT_CSS_FILE` declares, so the rasteriser's font loads; `var(--jp-font-display)` would not resolve because the raster page loads no token CSS.
3. After every other file has been written and recorded (as the last step before returning), rasterise the card in its own call, so it does not share job indexes with the icon call or T-0427's favicon call:
   ```ts
   const cardSvg = renderToStaticMarkup(
     createElement(SocialCard, { brand, palette: exportTemplatePalette("light"), fontFamily }),
   );
   const [card] = await rasterise([{ svg: cardSvg, width: SOCIAL_CARD_WIDTH, height: SOCIAL_CARD_HEIGHT }], FONT_CSS_FILE);
   if (!card) throw new Error("brand-assets: no image for social-card.png");
   ```
   Check `pngSize(card)` against 1200 × 630 with the same mismatch error as the icons, `writeFileSync(join(outDir, "social-card.png"), card)`, and push `{ file: "social-card.png", label: "Social card", format: "PNG", width: SOCIAL_CARD_WIDTH, height: SOCIAL_CARD_HEIGHT, bytes: card.length }` last. T-0425's zip step (whether it lands before or after this task) stays the very last step of `buildBrandAssets`, so the card is written before it and lands in the zip.
4. Gates: `make typecheck`, `make test`, `make test-e2e` (unsandboxed), `make lint` (unsandboxed). When an unsandboxed run is refused, report AC1 to AC3 as not run.
5. Visual check after `make brand-assets`: open `apps/gallery/brand-assets/social-card.png` in an image viewer: the headline is set in the same bold Inter Tight as the gallery's `h1` on `#/` (compare the "S" and "y" side by side; a system fallback looks visibly wider), on two lines ("Software that stays out of" / "your way."), left-aligned with the lockup; one thin rule and a short accent bar near the bottom; no gradient, shadow or glow.
