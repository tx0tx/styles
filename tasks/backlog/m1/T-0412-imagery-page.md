---
id: T-0412
title: Fill the brand book's Imagery page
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
touches: [apps/gallery/src/pages/brand/imagery-page.tsx, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0403, T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Imagery; data from jplimack.imagery"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A designer can see which frame ratios the brand uses and how images should and should not be composed.

## Out of scope
- Real photography or product screenshots: the brand has none yet (`placeholder: true`); frames are drawn as empty placeholders.
- Image components themselves: `Image`, `AspectRatio` already exist.

## Acceptance criteria
- AC1. Given the Imagery page with `jplimack`, when it renders, then it has `BrandSection`s with ids `imagery-rules`, `imagery-frames`, `imagery-composition`, in that order.
- AC2. Given the "Frames" section, when it renders, then it shows three `.jp-aspect-ratio` frames whose inline `--jp-aspect-ratio` values, rounded to four decimals, are `1.7778` (16:9), `1.3333` (4:3) and `1.0000` (1:1), captioned "16:9 · Heroes, social cards, slides", "4:3 · Cards and articles", "1:1 · Avatars and thumbnails".
- AC3. Given the "Composition" section, when it renders, then it holds two DoDont pairs (four `.jp-do-dont`, alternating do/dont), each with an `example`.
- AC4. Given `make gallery`, when `#/brand/imagery` is viewed in light and in dark at desktop and 375 px widths, then the frames keep their ratios, placeholders use the muted surface with a centred image icon, and the do/don't examples read correctly without colour (Build notes 8 lists what is seen in each scheme).

## Cases not decided here
None: the page has no inputs beyond `brand.imagery` (rules list, covered by T-0410's AC3) and the fixed frame table.

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (vitest `docs`), in a new `describe("imagery page")` that renders `<ThemeEditorProvider><BrandImageryPage brand={jplimack} /></ThemeEditorProvider>` (import the page from `./brand/imagery-page.tsx`).
- AC1 — "orders the imagery sections" (write this one first) — asserts `Array.from(container.querySelectorAll("section.jp-brand-section"), (section) => section.getAttribute("aria-labelledby"))` equals `["imagery-rules", "imagery-frames", "imagery-composition"]` — fails before the work because T-0410's page has only `["imagery-rules"]`.
- AC2 — "shows the three frame ratios with their uses" — within `section[aria-labelledby="imagery-frames"]`, asserts `Array.from(section.querySelectorAll<HTMLElement>(".jp-aspect-ratio"), (frame) => Number(frame.style.getPropertyValue("--jp-aspect-ratio")).toFixed(4))` equals `["1.7778", "1.3333", "1.0000"]` and the `figcaption` texts equal `["16:9 · Heroes, social cards, slides", "4:3 · Cards and articles", "1:1 · Avatars and thumbnails"]` — fails before the work because the section does not exist (`section` is null).
- AC3 — "pairs composition guidance" — within `section[aria-labelledby="imagery-composition"]`, asserts `Array.from(section.querySelectorAll(".jp-do-dont"), (card) => card.getAttribute("data-kind"))` equals `["do", "dont", "do", "dont"]` and `.jp-do-dont__example` count is 4 — fails before the work because the section does not exist.
- AC4 — browser check (Build notes 8), recorded in the report with what was seen in light and in dark.

## Provides
- The finished `BrandImageryPage` in `apps/gallery/src/pages/brand/imagery-page.tsx`.
- Gallery CSS `.g-frames`, `.g-frame`, `.g-frame__placeholder`, `.g-frame__caption`.

## Relies on
- T-0410 — `BrandImageryPage` with `imagery-rules`, and the route harness.
- T-0403 — `DoDont` with `example`.
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/pages/brand/imagery-page.tsx` (T-0410), `packages/styles/src/components/aspect-ratio/aspect-ratio.tsx` (prop `ratio: number`), `packages/styles/src/internal/icons.tsx` (`ImageIcon`).
2. Constant table in the page:
   ```ts
   const FRAMES = [
     { ratio: 16 / 9, label: "16:9", use: "Heroes, social cards, slides" },
     { ratio: 4 / 3, label: "4:3", use: "Cards and articles" },
     { ratio: 1, label: "1:1", use: "Avatars and thumbnails" },
   ] as const;
   ```
   `AspectRatio` writes the raw number; the test compares `Number(style.getPropertyValue("--jp-aspect-ratio")).toFixed(4)` with `"1.7778"`, `"1.3333"`, `"1.0000"`.
   Imports: `import { AspectRatio, BrandSection, DoDont } from "@jplimack/styles";`, `import type { Brand } from "@jplimack/styles/brand";`, `import { ImageIcon } from "@styles-src/internal/icons.tsx";`, `import { withCustomProperties } from "@styles-src/internal/layout-style.ts";`, `import { PageHeader } from "../../ui.tsx";`. Module-level `const FRAME_STYLE = withCustomProperties({ "--jp-aspect-ratio-radius": "var(--jp-radius-lg)" }, undefined);` and `const COMPOSITION_RATIO = 4 / 3;`.
3. Frames: `<div className="g-frames">{FRAMES.map((frame) => (<figure key={frame.label} className="g-frame"><AspectRatio ratio={frame.ratio} style={FRAME_STYLE}><div className="g-frame__placeholder"><ImageIcon /></div></AspectRatio><figcaption className="g-frame__caption">{frame.label} · {frame.use}</figcaption></figure>))}</div>`.
4. Composition: two `<div className="g-grid-2">` blocks, in this order:
   - Block 1, do: `<DoDont kind="do" example={<AspectRatio ratio={COMPOSITION_RATIO}><div className="g-frame__placeholder"><span className="g-frame__subject" /></div></AspectRatio>}>One subject, cropped tight.</DoDont>`; dont: `<DoDont kind="dont" example={<AspectRatio ratio={COMPOSITION_RATIO}><div className="g-frame__placeholder" data-layout="scattered"><span className="g-frame__subject" /><span className="g-frame__subject" /><span className="g-frame__subject" /></div></AspectRatio>}>Don't let several subjects compete for attention.</DoDont>`.
   - Block 2, do: `<DoDont kind="do" example={<div className="g-frame"><AspectRatio ratio={COMPOSITION_RATIO}><div className="g-frame__placeholder"><ImageIcon /></div></AspectRatio><p className="g-frame__caption">Quarterly revenue by region</p></div>}>Set words in type next to the image.</DoDont>`; dont: `<DoDont kind="dont" example={<AspectRatio ratio={COMPOSITION_RATIO}><div className="g-frame__placeholder"><span className="g-frame__baked-text">SALE 50%</span></div></AspectRatio>}>Don't bake text into the image.</DoDont>`.
5. CSS (append under `/* Brand book */` in gallery.css; tokens only, no gradients):
   - `.g-frames { display: grid; grid-template-columns: 2fr 1.5fr 1fr; gap: var(--jp-space-4); align-items: end; }` and `@media (max-width: 48rem) { .g-frames { grid-template-columns: 1fr; } }` (48rem is `BREAKPOINTS.md`; media queries cannot read tokens).
   - `.g-frame { display: grid; gap: var(--jp-space-2); margin: 0; }`
   - `.g-frame__placeholder { display: grid; place-items: center; inline-size: 100%; block-size: 100%; color: var(--jp-color-fg-subtle); font-size: var(--jp-text-3xl); }`
   - `.g-frame__caption { margin: 0; color: var(--jp-color-fg-muted); font-size: var(--jp-text-sm); }`
   - `.g-frame__subject { inline-size: 40%; block-size: 55%; border-radius: var(--jp-radius-md); background: var(--jp-color-border-strong); }`
   - `.g-frame__placeholder[data-layout="scattered"] { grid-template: repeat(3, 1fr) / repeat(3, 1fr); place-items: stretch; }` and `.g-frame__placeholder[data-layout="scattered"] .g-frame__subject { inline-size: 70%; block-size: 70%; }` with `:nth-child(1) { grid-area: 1 / 1; justify-self: start; align-self: start; }`, `:nth-child(2) { grid-area: 2 / 2; justify-self: center; align-self: center; }`, `:nth-child(3) { grid-area: 3 / 3; justify-self: end; align-self: end; }` (each selector prefixed with `.g-frame__placeholder[data-layout="scattered"] .g-frame__subject`).
   - `.g-frame__baked-text { color: var(--jp-color-fg); font-family: var(--jp-font-display); font-size: var(--jp-text-2xl); font-weight: var(--jp-weight-bold); }` (`fg` on the frame's `bg-muted` is a required AA pair, so axe passes).
6. Tests: as in "Tests to write first". The `ImageIcon` is `aria-hidden` and the placeholders hold no image, so axe needs no alt text.
7. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-build`. Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
8. Browser check: `make gallery`, open http://localhost:5173/#/brand/imagery and switch the scheme with the `ThemeToggle` in the gallery header. Light: the three "Frames" (`.g-frame .jp-aspect-ratio`) are flat light-grey boxes with rounded corners, a centred faint image icon, widest first, bottoms aligned; dark: the same boxes in a dark muted tint with the icon still faintly visible. In "Composition", in both schemes, the Do frame holds one large block, the Don't frame three small blocks on a diagonal, the second Do shows a caption line under the frame and the second Don't shows "SALE 50%" in bold display type inside the frame; each card's Do/Don't tag text says which is which without relying on colour. With the DevTools device toolbar at 375 px wide, the frames stack in one column and keep their ratios.
