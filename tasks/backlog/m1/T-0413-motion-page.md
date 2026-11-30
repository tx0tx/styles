---
id: T-0413
title: Fill the brand book's Motion page
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0410]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/motion-page.tsx, apps/gallery/src/pages/brand/motion-page.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Motion; data from jplimack.motion and the duration/ease tokens in SCALARS (packages/styles/src/tokens/definitions.ts)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0410]
---

## Outcome
A developer can see and replay every duration and easing token, and how reduced motion changes them, before using them.

## Out of scope
- New motion tokens or changing their values: token work belongs to E-002.
- Component-level animation docs: each component's meta.
- Watching the dots move in a browser: not done (the owner stopped browser checks). The tests prove the markup, the state switch and the per-row custom properties; the CSS in Build notes step 5 turns them into motion.

## Acceptance criteria
- AC1. Given the Motion page with `jplimack`, when it renders, then it has `BrandSection`s with ids `motion-rules`, `motion-durations`, `motion-easing`, `motion-reduced`, in that order.
- AC2. Given the "Durations" section, when it renders, then its table has one row per `SCALARS` key starting `duration-` (`duration-fast`, `duration-normal`, `duration-slow`), each showing `--jp-<key>`, the token's `value` and `description`; the "Easing" table does the same for the keys starting `ease-` (`ease-out`, `ease-in-out`).
- AC3. Given the page, when the "Play" button is pressed, then the `.g-motion-demo` element gets `data-played` and the button reads "Reset"; pressing it again removes `data-played` and the button reads "Play". (The label carries the state, so the button has no `aria-pressed`: a toggle button's name must not change with its state.)
- AC4. Given the Durations rows, when they render, then each dot's inline `--g-motion-duration` is `var(--jp-<key>)` with `--g-motion-ease` `var(--jp-ease-in-out)`, and each Easing row's dot has `--g-motion-duration` `var(--jp-duration-slow)` and `--g-motion-ease` `var(--jp-<key>)`, so the demos follow a theme's live token values.

## Cases not decided here
- A theme that overrides `--jp-duration-*`: the demos read the live CSS variables (AC4), so they follow; the table shows the library default values from `SCALARS` (stated in the Durations description).
- Reduced motion: the gallery's own `.g-motion-dot` transition is cut to 1 ms by the media query in Build notes step 5, because the library's global rule in `packages/styles/src/base/base.css` matches only `jp-` classes.

## Tests to write first
All in `apps/gallery/src/pages/brand/motion-page.test.tsx` (new; vitest `docs`, `make test FILTER=motion-page`), whose full content is in Build notes step 3. Each test renders `<ThemeEditorProvider><BrandMotionPage brand={jplimack} /></ThemeEditorProvider>`. Before the work the page (from T-0410) has only its Rules section.
- AC1 — "orders the motion sections" (write this one first) — asserts the `aria-labelledby` of every `section.jp-brand-section` equals `["motion-rules", "motion-durations", "motion-easing", "motion-reduced"]` — fails before the work because the list is `["motion-rules"]`.
- AC2 — "tables every duration- token" and "tables every ease- token" (one `it.each`) — for `["duration-", "motion-durations", 3]` and `["ease-", "motion-easing", 2]`: asserts the matching `SCALARS` key count equals 3 and 2, the section's `tbody tr` count equals it, and row `i`'s `textContent` contains `--jp-${name}`, `SCALARS[name]?.value` and `SCALARS[name]?.description` for the `i`-th matching key — fails before the work because there are no rows (length 0).
- AC3 — "plays and resets the demo" — with `const user = userEvent.setup()` (named import `userEvent` from `@testing-library/user-event`): clicks the button named "Play", asserts `.g-motion-demo` `hasAttribute("data-played")` is `true`; clicks the button named "Reset", asserts it is `false` and a button named "Play" is in the document — fails before the work because there is no "Play" button (`getByRole` throws).
- AC4 — "points each demo dot at its token" — asserts the `[--g-motion-duration, --g-motion-ease]` pairs (`style.getPropertyValue`) of the `.g-motion-dot`s in `motion-durations` equal `[["var(--jp-duration-fast)", "var(--jp-ease-in-out)"], ["var(--jp-duration-normal)", "var(--jp-ease-in-out)"], ["var(--jp-duration-slow)", "var(--jp-ease-in-out)"]]` and in `motion-easing` equal `[["var(--jp-duration-slow)", "var(--jp-ease-out)"], ["var(--jp-duration-slow)", "var(--jp-ease-in-out)"]]` — fails before the work because there are no dots (`[]`).

## Provides
- The finished `BrandMotionPage` in `apps/gallery/src/pages/brand/motion-page.tsx`.
- Gallery CSS `.g-motion-demo`, `.g-motion-track`, `.g-motion-dot`.

## Relies on
- T-0410 — `BrandMotionPage` in `apps/gallery/src/pages/brand/motion-page.tsx` with `motion-rules`, and the route harness in `brand-routes.test.tsx`, which this task does not edit.
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page with one CSS transition, in a lazy chunk; `make gallery-budget` must still pass.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`SCALARS` token definitions.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 10 (T-0373, T-0410, T-0435, T-0366), merged with T-0374, T-0411, T-0412 and T-0415 built in parallel: the build notes were applied as written; `make typecheck`, `make test` (all suites), `make gallery-budget` and `make lint` (after `make fmt`) passed. Before the work all five tests fail with the reasons given. This task's tests live in their own file, and its CSS goes after `.g-scale-sample`, a different anchor from each parallel task's, so `git merge-file` merges all five cleanly. The browser criterion became AC4 (the custom properties the transition reads), and `aria-pressed` was dropped from the Play/Reset button because its label already changes. Exemplar: the contrast table in `apps/gallery/src/pages/brand-pages.tsx` (`.g-table-wrap` and `.g-table`).

## Build notes
1. Read `apps/gallery/src/pages/brand/motion-page.tsx` (T-0410), `packages/styles/src/tokens/definitions.ts` `SCALARS` (`duration-fast` 120ms, `duration-normal` 200ms, `duration-slow` 320ms, `ease-out`, `ease-in-out`; no other keys start with `duration-` or `ease-`), `packages/styles/src/base/base.css` (the reduced-motion rule, `jp-` classes only) and the `/* Brand book */` block of `apps/gallery/src/gallery.css`.
2. Write the test file of step 3 first and run `make -o node_modules/.install-stamp test FILTER=motion-page`: all five tests fail.
3. Create `apps/gallery/src/pages/brand/motion-page.test.tsx`:
   ```tsx
   import { jplimack } from "@styles-src/brand/jplimack.ts";
   import { SCALARS } from "@styles-src/tokens/definitions.ts";
   import { render, screen } from "@testing-library/react";
   import { userEvent } from "@testing-library/user-event";
   import { describe, expect, it } from "vitest";
   import { ThemeEditorProvider } from "../../theme-state.tsx";
   import { BrandMotionPage } from "./motion-page.tsx";

   function renderPage(): HTMLElement {
     return render(
       <ThemeEditorProvider>
         <BrandMotionPage brand={jplimack} />
       </ThemeEditorProvider>,
     ).container;
   }

   describe("motion page", () => {
     it("orders the motion sections", () => {
       const container = renderPage();
       expect(
         Array.from(container.querySelectorAll("section.jp-brand-section"), (section) =>
           section.getAttribute("aria-labelledby"),
         ),
       ).toEqual(["motion-rules", "motion-durations", "motion-easing", "motion-reduced"]);
     });

     it.each([
       ["duration-", "motion-durations", 3],
       ["ease-", "motion-easing", 2],
     ] as const)("tables every %s token", (prefix, id, count) => {
       const container = renderPage();
       const names = Object.keys(SCALARS).filter((name) => name.startsWith(prefix));
       const rows = Array.from(
         container.querySelectorAll(`section[aria-labelledby="${id}"] tbody tr`),
       );
       expect(names).toHaveLength(count);
       expect(rows).toHaveLength(names.length);
       names.forEach((name, i) => {
         const text = rows[i]?.textContent ?? "";
         expect(text).toContain(`--jp-${name}`);
         expect(text).toContain(SCALARS[name]?.value);
         expect(text).toContain(SCALARS[name]?.description);
       });
     });

     it("points each demo dot at its token", () => {
       const container = renderPage();
       const dots = (id: string) =>
         Array.from(
           container.querySelectorAll<HTMLElement>(`section[aria-labelledby="${id}"] .g-motion-dot`),
           (dot) => [
             dot.style.getPropertyValue("--g-motion-duration"),
             dot.style.getPropertyValue("--g-motion-ease"),
           ],
         );
       expect(dots("motion-durations")).toEqual([
         ["var(--jp-duration-fast)", "var(--jp-ease-in-out)"],
         ["var(--jp-duration-normal)", "var(--jp-ease-in-out)"],
         ["var(--jp-duration-slow)", "var(--jp-ease-in-out)"],
       ]);
       expect(dots("motion-easing")).toEqual([
         ["var(--jp-duration-slow)", "var(--jp-ease-out)"],
         ["var(--jp-duration-slow)", "var(--jp-ease-in-out)"],
       ]);
     });

     it("plays and resets the demo", async () => {
       const user = userEvent.setup();
       const container = renderPage();
       await user.click(screen.getByRole("button", { name: "Play" }));
       expect(container.querySelector(".g-motion-demo")?.hasAttribute("data-played")).toBe(true);
       await user.click(screen.getByRole("button", { name: "Reset" }));
       expect(container.querySelector(".g-motion-demo")?.hasAttribute("data-played")).toBe(false);
       expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
     });
   });
   ```
4. Replace the whole of `apps/gallery/src/pages/brand/motion-page.tsx` with the following. One `.g-motion-demo` wraps the Durations and Easing sections, so the one button drives both tables.
   ```tsx
   import { BrandSection, Button } from "@jplimack/styles";
   import type { Brand } from "@jplimack/styles/brand";
   import { withCustomProperties } from "@styles-src/internal/layout-style.ts";
   import { SCALARS } from "@styles-src/tokens/definitions.ts";
   import { type CSSProperties, useState } from "react";
   import { PageHeader } from "../../ui.tsx";

   const DURATIONS = Object.entries(SCALARS).filter(([name]) => name.startsWith("duration-"));
   const EASINGS = Object.entries(SCALARS).filter(([name]) => name.startsWith("ease-"));

   function TokenTable({
     rows,
     dotStyle,
   }: {
     rows: typeof DURATIONS;
     dotStyle: (name: string) => CSSProperties;
   }) {
     return (
       <div className="g-table-wrap">
         <table className="g-table">
           <thead>
             <tr>
               <th scope="col">Token</th>
               <th scope="col">Value</th>
               <th scope="col">Use</th>
               <th scope="col">Demo</th>
             </tr>
           </thead>
           <tbody>
             {rows.map(([name, token]) => (
               <tr key={name}>
                 <th scope="row">
                   <code>--jp-{name}</code>
                 </th>
                 <td>
                   <code>{token.value}</code>
                 </td>
                 <td>{token.description}</td>
                 <td>
                   <div className="g-motion-track">
                     <span className="g-motion-dot" style={dotStyle(name)} />
                   </div>
                 </td>
               </tr>
             ))}
           </tbody>
         </table>
       </div>
     );
   }

   const durationDot = (name: string) =>
     withCustomProperties(
       { "--g-motion-duration": `var(--jp-${name})`, "--g-motion-ease": "var(--jp-ease-in-out)" },
       undefined,
     );
   const easingDot = (name: string) =>
     withCustomProperties(
       { "--g-motion-duration": "var(--jp-duration-slow)", "--g-motion-ease": `var(--jp-${name})` },
       undefined,
     );

   export function BrandMotionPage({ brand }: { brand: Brand }) {
     const [played, setPlayed] = useState(false);
     return (
       <article>
         <PageHeader
           eyebrow="Brand book"
           title="Motion"
           lead="Short, purposeful and always optional."
         />
         <BrandSection id="motion-rules" title="Rules">
           <ul className="g-list">
             {brand.motion.map((rule) => (
               <li key={rule}>{rule}</li>
             ))}
           </ul>
         </BrandSection>
         <div className="g-motion-demo" data-played={played ? "" : undefined}>
           <BrandSection
             id="motion-durations"
             title="Durations"
             description="Values are the library defaults; the demos read the live tokens, so a theme's overrides play here."
           >
             <Button
               size="sm"
               variant="outline"
               tone="neutral"
               onClick={() => setPlayed((value) => !value)}
             >
               {played ? "Reset" : "Play"}
             </Button>
             <TokenTable rows={DURATIONS} dotStyle={durationDot} />
           </BrandSection>
           <BrandSection id="motion-easing" title="Easing">
             <TokenTable rows={EASINGS} dotStyle={easingDot} />
           </BrandSection>
         </div>
         <BrandSection id="motion-reduced" title="Reduced motion">
           <p>
             When someone asks for reduced motion, the library cuts every transition and animation of
             its components to 1 ms and plays infinite animations once. Apps do the same for their own
             motion. Design so that nothing depends on seeing the movement.
           </p>
         </BrandSection>
       </article>
     );
   }
   ```
5. CSS: in `apps/gallery/src/gallery.css`, insert the following directly after the `.g-scale-sample { … }` rule (the one ending `white-space: nowrap;`) and before `.g-principle {`, leaving one blank line on each side. Parallel tasks insert after other rules (T-0411 after `.g-logo-tile__label`, T-0412 after `.g-content .g-ramp h3`, T-0415 after `.g-principle`, T-0374 at the end of the file); do not move or reorder anything else. Transitioning `inset-inline-start` is fine for five dots; do not add `will-change`.
   ```css
   .g-motion-track {
     position: relative;
     inline-size: 100%;
     min-inline-size: 8rem;
     block-size: var(--jp-space-4);
     border-radius: var(--jp-radius-full);
     background: var(--jp-color-bg-muted);
   }

   .g-motion-dot {
     position: absolute;
     inset-block-start: 0;
     inset-inline-start: 0;
     inline-size: var(--jp-space-4);
     block-size: var(--jp-space-4);
     border-radius: var(--jp-radius-full);
     background: var(--jp-color-fg);
     transition: inset-inline-start var(--g-motion-duration) var(--g-motion-ease);
   }

   .g-motion-demo[data-played] .g-motion-dot {
     inset-inline-start: calc(100% - var(--jp-space-4));
   }

   @media (prefers-reduced-motion: reduce) {
     .g-motion-dot {
       transition-duration: 1ms;
     }
   }
   ```
6. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-budget` (it builds the gallery first). Then ask for an unsandboxed run of `make fmt` followed by `make lint` (Trunk's cache is outside the sandbox); if it is refused, report lint as not run. No browser check.

## Evidence
- Built by a Haiku builder from this specification, commit 85fc96e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2660 passed. `make test-react18`: 2660 passed. `make gallery-budget`: 153,239 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
