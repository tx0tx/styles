---
id: T-0412
title: Fill the brand book's Imagery page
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
touches: [apps/gallery/src/pages/brand/imagery-page.tsx, apps/gallery/src/pages/brand/imagery-page.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0403, T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Imagery; data from jplimack.imagery"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0403, T-0410]
---

## Outcome
A designer can see which frame ratios the brand uses and how images should and should not be composed.

## Out of scope
- Real photography or product screenshots: the brand has none yet (`placeholder: true`); frames are drawn as empty placeholders.
- Image components themselves: `Image`, `AspectRatio` already exist.
- Looking at the page in a browser: not done (the owner stopped browser checks); the tests below and T-0410's route harness (one `h1`, axe) cover it.

## Acceptance criteria
- AC1. Given the Imagery page with `jplimack`, when it renders, then it has `BrandSection`s with ids `imagery-rules`, `imagery-frames` (title "Frames"), `imagery-composition` (title "Composition"), in that order.
- AC2. Given the "Frames" section, when it renders, then it shows three `.jp-aspect-ratio` frames whose inline `--jp-aspect-ratio` values, rounded to four decimals, are `1.7778` (16:9), `1.3333` (4:3) and `1.0000` (1:1), captioned "16:9 · Heroes, social cards, slides", "4:3 · Cards and articles", "1:1 · Avatars and thumbnails".
- AC3. Given the "Composition" section, when it renders, then it holds two DoDont pairs (four `.jp-do-dont`, alternating do/dont), each with an `example`.

## Cases not decided here
None: the page has no inputs beyond `brand.imagery` (rules list, covered by T-0410's AC3) and the fixed frame table.

## Tests to write first
All in `apps/gallery/src/pages/brand/imagery-page.test.tsx` (new; vitest `docs`, `make test FILTER=imagery-page`), whose full content is in Build notes step 3. Each test renders `<ThemeEditorProvider><BrandImageryPage brand={jplimack} /></ThemeEditorProvider>`. Before the work the page (from T-0410) has only its Rules section.
- AC1 — "orders the imagery sections" (write this one first) — asserts the `aria-labelledby` of every `section.jp-brand-section` equals `["imagery-rules", "imagery-frames", "imagery-composition"]` — fails before the work because the list is `["imagery-rules"]`.
- AC2 — "shows the three frame ratios with their uses" — within `section[aria-labelledby="imagery-frames"]` (asserted not null), asserts `Number(frame.style.getPropertyValue("--jp-aspect-ratio")).toFixed(4)` of each `.jp-aspect-ratio` equals `["1.7778", "1.3333", "1.0000"]` and the `figcaption` texts equal `["16:9 · Heroes, social cards, slides", "4:3 · Cards and articles", "1:1 · Avatars and thumbnails"]` — fails before the work because the section is `null`.
- AC3 — "pairs composition guidance" — within `section[aria-labelledby="imagery-composition"]` (asserted not null), asserts the `data-kind` of each `.jp-do-dont` equals `["do", "dont", "do", "dont"]` and `.jp-do-dont__example` count is 4 — fails before the work because the section is `null`.

## Provides
- The finished `BrandImageryPage` in `apps/gallery/src/pages/brand/imagery-page.tsx`.
- Gallery CSS `.g-frames`, `.g-frame`, `.g-frame__placeholder`, `.g-frame__caption`, `.g-frame__subject`, `.g-frame__baked-text`.

## Relies on
- T-0410 — `BrandImageryPage` in `apps/gallery/src/pages/brand/imagery-page.tsx` with `imagery-rules`, and the route harness in `brand-routes.test.tsx`, which this task does not edit.
- T-0403 — `DoDont` with `example`.
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page in a lazy chunk; `make gallery-budget` must still pass.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 10 (T-0373, T-0410, T-0435, T-0366), merged with T-0374, T-0411, T-0413 and T-0415 built in parallel: the build notes were applied as written; `make typecheck`, `make test` (all suites), `make gallery-budget` and `make lint` (after `make fmt`) passed. Before the work all three tests fail with the reasons given. This task's tests live in their own file, and its CSS goes after `.g-content .g-ramp h3`, a different anchor from each parallel task's, so `git merge-file` merges all five cleanly. `AspectRatio` writes the raw ratio (`1.7777777777777777`) into `--jp-aspect-ratio`; the test rounds it. Exemplar: `apps/gallery/src/pages/brand-pages.tsx`.

## Build notes
1. Read `apps/gallery/src/pages/brand/imagery-page.tsx` (T-0410), `packages/styles/src/components/aspect-ratio/aspect-ratio.tsx` (prop `ratio: number`; its CSS reads `--jp-aspect-ratio-radius`, default 0) and the `/* Brand book */` block of `apps/gallery/src/gallery.css`.
2. Write the test file of step 3 first and run `make -o node_modules/.install-stamp test FILTER=imagery-page`: all three tests fail.
3. Create `apps/gallery/src/pages/brand/imagery-page.test.tsx`:
   ```tsx
   import { jplimack } from "@styles-src/brand/jplimack.ts";
   import { render } from "@testing-library/react";
   import { describe, expect, it } from "vitest";
   import { ThemeEditorProvider } from "../../theme-state.tsx";
   import { BrandImageryPage } from "./imagery-page.tsx";

   function renderPage(): HTMLElement {
     return render(
       <ThemeEditorProvider>
         <BrandImageryPage brand={jplimack} />
       </ThemeEditorProvider>,
     ).container;
   }

   describe("imagery page", () => {
     it("orders the imagery sections", () => {
       const container = renderPage();
       expect(
         Array.from(container.querySelectorAll("section.jp-brand-section"), (section) =>
           section.getAttribute("aria-labelledby"),
         ),
       ).toEqual(["imagery-rules", "imagery-frames", "imagery-composition"]);
     });

     it("shows the three frame ratios with their uses", () => {
       const section = renderPage().querySelector('section[aria-labelledby="imagery-frames"]');
       expect(section).not.toBeNull();
       expect(
         Array.from(section?.querySelectorAll<HTMLElement>(".jp-aspect-ratio") ?? [], (frame) =>
           Number(frame.style.getPropertyValue("--jp-aspect-ratio")).toFixed(4),
         ),
       ).toEqual(["1.7778", "1.3333", "1.0000"]);
       expect(
         Array.from(section?.querySelectorAll("figcaption") ?? [], (caption) => caption.textContent),
       ).toEqual([
         "16:9 · Heroes, social cards, slides",
         "4:3 · Cards and articles",
         "1:1 · Avatars and thumbnails",
       ]);
     });

     it("pairs composition guidance", () => {
       const section = renderPage().querySelector('section[aria-labelledby="imagery-composition"]');
       expect(section).not.toBeNull();
       expect(
         Array.from(section?.querySelectorAll(".jp-do-dont") ?? [], (card) =>
           card.getAttribute("data-kind"),
         ),
       ).toEqual(["do", "dont", "do", "dont"]);
       expect(section?.querySelectorAll(".jp-do-dont__example") ?? []).toHaveLength(4);
     });
   });
   ```
4. Replace the whole of `apps/gallery/src/pages/brand/imagery-page.tsx` with the following. (`ImageIcon` is `aria-hidden` and the placeholders hold no image, so axe needs no alt text; `--jp-color-fg` on the frame's `--jp-color-bg-muted` is a required AA pair.)
   ```tsx
   import { AspectRatio, BrandSection, DoDont } from "@jplimack/styles";
   import type { Brand } from "@jplimack/styles/brand";
   import { ImageIcon } from "@styles-src/internal/icons.tsx";
   import { withCustomProperties } from "@styles-src/internal/layout-style.ts";
   import { PageHeader } from "../../ui.tsx";

   const FRAMES = [
     { ratio: 16 / 9, label: "16:9", use: "Heroes, social cards, slides" },
     { ratio: 4 / 3, label: "4:3", use: "Cards and articles" },
     { ratio: 1, label: "1:1", use: "Avatars and thumbnails" },
   ] as const;

   const FRAME_STYLE = withCustomProperties(
     { "--jp-aspect-ratio-radius": "var(--jp-radius-lg)" },
     undefined,
   );
   const COMPOSITION_RATIO = 4 / 3;

   export function BrandImageryPage({ brand }: { brand: Brand }) {
     return (
       <article>
         <PageHeader
           eyebrow="Brand book"
           title="Imagery"
           lead="Real product and real data, cropped tight."
         />
         <BrandSection id="imagery-rules" title="Rules">
           <ul className="g-list">
             {brand.imagery.map((rule) => (
               <li key={rule}>{rule}</li>
             ))}
           </ul>
         </BrandSection>
         <BrandSection id="imagery-frames" title="Frames">
           <div className="g-frames">
             {FRAMES.map((frame) => (
               <figure key={frame.label} className="g-frame">
                 <AspectRatio ratio={frame.ratio} style={FRAME_STYLE}>
                   <div className="g-frame__placeholder">
                     <ImageIcon />
                   </div>
                 </AspectRatio>
                 <figcaption className="g-frame__caption">
                   {frame.label} · {frame.use}
                 </figcaption>
               </figure>
             ))}
           </div>
         </BrandSection>
         <BrandSection id="imagery-composition" title="Composition">
           <div className="g-grid-2">
             <DoDont
               kind="do"
               example={
                 <AspectRatio ratio={COMPOSITION_RATIO}>
                   <div className="g-frame__placeholder">
                     <span className="g-frame__subject" />
                   </div>
                 </AspectRatio>
               }
             >
               One subject, cropped tight.
             </DoDont>
             <DoDont
               kind="dont"
               example={
                 <AspectRatio ratio={COMPOSITION_RATIO}>
                   <div className="g-frame__placeholder" data-layout="scattered">
                     <span className="g-frame__subject" />
                     <span className="g-frame__subject" />
                     <span className="g-frame__subject" />
                   </div>
                 </AspectRatio>
               }
             >
               Don't let several subjects compete for attention.
             </DoDont>
           </div>
           <div className="g-grid-2">
             <DoDont
               kind="do"
               example={
                 <div className="g-frame">
                   <AspectRatio ratio={COMPOSITION_RATIO}>
                     <div className="g-frame__placeholder">
                       <ImageIcon />
                     </div>
                   </AspectRatio>
                   <p className="g-frame__caption">Quarterly revenue by region</p>
                 </div>
               }
             >
               Set words in type next to the image.
             </DoDont>
             <DoDont
               kind="dont"
               example={
                 <AspectRatio ratio={COMPOSITION_RATIO}>
                   <div className="g-frame__placeholder">
                     <span className="g-frame__baked-text">SALE 50%</span>
                   </div>
                 </AspectRatio>
               }
             >
               Don't bake text into the image.
             </DoDont>
           </div>
         </BrandSection>
       </article>
     );
   }
   ```
5. CSS: in `apps/gallery/src/gallery.css`, insert the following directly after the `.g-content .g-ramp h3 { text-transform: capitalize; }` rule and before `.g-contrast-sample {`, leaving one blank line on each side. Parallel tasks insert after other rules (T-0411 after `.g-logo-tile__label`, T-0413 after `.g-scale-sample`, T-0415 after `.g-principle`, T-0374 at the end of the file); do not move or reorder anything else. (48rem is `BREAKPOINTS.md`; media queries cannot read tokens.)
   ```css
   .g-frames {
     display: grid;
     grid-template-columns: 2fr 1.5fr 1fr;
     align-items: end;
     gap: var(--jp-space-4);
   }

   @media (max-width: 48rem) {
     .g-frames {
       grid-template-columns: 1fr;
     }
   }

   .g-frame {
     display: grid;
     gap: var(--jp-space-2);
     margin: 0;
   }

   .g-frame__placeholder {
     display: grid;
     place-items: center;
     inline-size: 100%;
     block-size: 100%;
     color: var(--jp-color-fg-subtle);
     font-size: var(--jp-text-3xl);
   }

   .g-frame__caption {
     margin: 0;
     color: var(--jp-color-fg-muted);
     font-size: var(--jp-text-sm);
   }

   .g-frame__subject {
     inline-size: 40%;
     block-size: 55%;
     border-radius: var(--jp-radius-md);
     background: var(--jp-color-border-strong);
   }

   .g-frame__placeholder[data-layout="scattered"] {
     grid-template: repeat(3, 1fr) / repeat(3, 1fr);
     place-items: stretch;
   }

   .g-frame__placeholder[data-layout="scattered"] .g-frame__subject {
     inline-size: 70%;
     block-size: 70%;
   }

   .g-frame__placeholder[data-layout="scattered"] .g-frame__subject:nth-child(1) {
     grid-area: 1 / 1;
     justify-self: start;
     align-self: start;
   }

   .g-frame__placeholder[data-layout="scattered"] .g-frame__subject:nth-child(2) {
     grid-area: 2 / 2;
     justify-self: center;
     align-self: center;
   }

   .g-frame__placeholder[data-layout="scattered"] .g-frame__subject:nth-child(3) {
     grid-area: 3 / 3;
     justify-self: end;
     align-self: end;
   }

   .g-frame__baked-text {
     color: var(--jp-color-fg);
     font-family: var(--jp-font-display);
     font-size: var(--jp-text-2xl);
     font-weight: var(--jp-weight-bold);
   }
   ```
6. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-budget` (it builds the gallery first). Then ask for an unsandboxed run of `make fmt` followed by `make lint` (Trunk's cache is outside the sandbox); if it is refused, report lint as not run. No browser check.

## Evidence
- Built by a Haiku builder from this specification, commit 85fc96e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2660 passed. `make test-react18`: 2660 passed. `make gallery-budget`: 153,239 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
