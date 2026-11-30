---
id: T-0264
title: Scroll the Carousel in the reading direction
kind: bug
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/components/carousel/carousel.tsx, packages/styles/src/components/carousel/carousel-direction.test.tsx, packages/styles/src/components/carousel/carousel.meta.ts, packages/styles/manifest.generated.json]
reuses: []
profile: ""
relates_to: [T-0023, T-0260, T-0265]
derived_from: "E-003 proven-when: right-to-left; carousel.tsx passes no `direction` to Embla, whose default is 'ltr' (embla-carousel 8.6.0 Options.direction: 'ltr' | 'rtl')"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
A Carousel inside a right-to-left `DirectionProvider` scrolls its slides towards the reading direction's end when moving next.

## Out of scope
- Arrow-key mapping and chevron mirroring: already direction-aware (`isRightToLeft` in `carousel.tsx`, `carousel.css:45`).
- Reading direction from CSS (`getComputedStyle(...).direction`) for Embla: not used, because the options are built before the element exists; Carousel follows the same `DirectionProvider` as Drawer and Toast.
- Exporting `DirectionProvider` from the library — T-0260; the test imports it from Base UI directly. The AC3 note uses the same wording as Drawer's note today (`drawer.meta.ts:25`, "supplied by Base UI's DirectionProvider"), which stays true after T-0260 because that export is Base UI's provider re-exported, so this task does not wait for T-0260. Rewording Carousel's note to point at the library export: not planned, because the wording stays accurate after T-0260.

## Acceptance criteria
- AC1. Given `<DirectionProvider direction="rtl">` (from `@base-ui/react/direction-provider`) wrapping a Carousel, when it renders, then Embla is initialised with `direction: "rtl"`.
- AC2. Given a Carousel with no `DirectionProvider`, when it renders, then Embla is initialised with `direction: "ltr"`. (Control pair of AC1: same mock, same assertion shape.)
- AC3. Given `carousel.meta.ts`, when its `a11y` notes are read, then they include exactly "Slides scroll in the reading direction supplied by Base UI's DirectionProvider; wrap right-to-left apps in it as well as setting `dir`."

## Cases not decided here
- Direction changing while mounted: `options` is memoised on `direction`, so Embla re-initialises (embla-carousel-react re-inits on options change); not tested — jsdom cannot show the scroll.
- `startIndex` after a direction change: keeps the original `startIndex` (it is a ref), as today for other option changes.

## Tests to write first
- AC1 — "initialises Embla right-to-left inside an RTL DirectionProvider" — `packages/styles/src/components/carousel/carousel-direction.test.tsx` (new, separate so its module mock stays out of the other Carousel tests), project `styles` — `expect(vi.mocked(useEmblaCarousel)).toHaveBeenLastCalledWith(expect.objectContaining({ direction: "rtl" }))` — fails until implemented because the options object has no `direction` key.
- AC2 — "initialises Embla left-to-right by default" — same file — the same assertion with `{ direction: "ltr" }` and no provider — fails until implemented for the same reason (`direction` absent).
- AC3 — "documents the reading direction in the a11y notes" — same file — `import carouselMeta from "./carousel.meta.ts";` then `expect(carouselMeta.a11y).toContain("Slides scroll in the reading direction supplied by Base UI's DirectionProvider; wrap right-to-left apps in it as well as setting `dir`.")` — fails until implemented because no note has that text.

## Provides
- Carousel passes `direction: useDirection()` (Base UI) to `useEmblaCarousel` (AC1, AC2).
- The Carousel a11y note in AC3.

## Relies on
- None: no task dependency. `useDirection(): "ltr" | "rtl"` from `@base-ui/react/direction-provider` (already used by `drawer.tsx:72`); Embla option `direction: AxisDirectionOptionType` (`'ltr' | 'rtl'`).

## Contract
None: no prop changes. Behaviour change: inside an RTL `DirectionProvider` Embla now scrolls right-to-left. Commit as `fix(carousel): scroll in the reading direction`.

## Measurement
- Benchmark: None: one option.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline in the new test:
```tsx
function Photos() {
  return (
    <Carousel aria-label="Photos">
      <CarouselContent>
        {["Ridge", "Valley", "Pass", "Lake"].map((title) => (
          <CarouselSlide key={title}>{title}</CarouselSlide>
        ))}
      </CarouselContent>
      <CarouselNext />
    </Carousel>
  );
}
```

## Readiness
All Definition of Ready items hold.

## Readiness notes
Preflight 2026-11-29: the Build notes 2 test was typechecked against `tsconfig.base.json` (tsc 7.0.2) and its AC1 test run against today's `carousel.tsx` in a scratch copy: it fails with the received options `{ active, align, containScroll, loop, startIndex }` and no `direction`, and with `restoreMocks: true` the `vi.fn(actual.default)` mock still records calls in the next test. T-0023 (also unordered with this task) edits the `active` line of the same `useMemo`; whichever lands second rebases onto the other. Exemplar: `components/drawer/drawer.tsx` (the same `useDirection()` call feeding a direction-dependent option).

## Build notes
1. Read `carousel.tsx` lines 151-164 (the `const options = useMemo(` block and the `useEmblaCarousel(options)` call after it; T-0023 also edits the `active` line inside that memo, so find it by that text if the lines have moved), `drawer.tsx` line 3 and 72 (`useDirection` usage), and `carousel.meta.ts`.
2. Write the test first (the `Photos` fixture from Fixtures goes between the mock and the `describe`):
   ```tsx
   import { DirectionProvider } from "@base-ui/react/direction-provider";
   import { render } from "@testing-library/react";
   import useEmblaCarousel from "embla-carousel-react";
   import { describe, expect, it, vi } from "vitest";
   import carouselMeta from "./carousel.meta.ts";
   import { Carousel, CarouselContent, CarouselNext, CarouselSlide } from "./carousel.tsx";

   vi.mock("embla-carousel-react", async (importOriginal) => {
     const actual = await importOriginal<typeof import("embla-carousel-react")>();
     return { ...actual, default: vi.fn(actual.default) };
   });

   describe("Carousel reading direction", () => {
     it("initialises Embla right-to-left inside an RTL DirectionProvider", () => {
       render(
         <DirectionProvider direction="rtl">
           <Photos />
         </DirectionProvider>,
       );
       expect(vi.mocked(useEmblaCarousel)).toHaveBeenLastCalledWith(
         expect.objectContaining({ direction: "rtl" }),
       );
     });

     it("initialises Embla left-to-right by default", () => {
       render(<Photos />);
       expect(vi.mocked(useEmblaCarousel)).toHaveBeenLastCalledWith(
         expect.objectContaining({ direction: "ltr" }),
       );
     });

     it("documents the reading direction in the a11y notes", () => {
       expect(carouselMeta.a11y).toContain(
         "Slides scroll in the reading direction supplied by Base UI's DirectionProvider; wrap right-to-left apps in it as well as setting `dir`.",
       );
     });
   });
   ```
   The Embla hook is the boundary being tested: its scrolling cannot be observed in jsdom, so asserting the options it receives is the behaviour. `useEmblaCarousel` is called with one argument (`carousel.tsx:164`), so the one-argument `toHaveBeenLastCalledWith` matches. Run `make test FILTER=carousel-direction` and see all three fail.
3. In `carousel.tsx`: `import { useDirection } from "@base-ui/react/direction-provider";`, `const direction = useDirection();` before the memo, add `direction` to the options object and to the memo's dependency list.
4. Add to `carousel.meta.ts` a11y, after the ArrowLeft/ArrowRight note: "Slides scroll in the reading direction supplied by Base UI's DirectionProvider; wrap right-to-left apps in it as well as setting `dir`."
5. Browser check (left to right only; the right-to-left walk needs T-0261's provider switch and is done by T-0265): `make gallery`, http://localhost:5173/#/components/carousel, once with the top-bar theme toggle on light and once on dark. In the first example, click Next: the next slide comes in from the right and the second dot becomes current, exactly as before the change; ArrowRight with focus inside does the same.
6. Gates: `make generate`, `make typecheck`, `make test`, then `make test-react18`, which reinstalls dependencies and so needs an unsandboxed run; if that run is refused, report test-react18 as not run and finish with the other gates.
7. Pitfalls: `restoreMocks: true` in `vitest.config.ts` restores `vi.fn(actual.default)` to that same implementation between tests, so the mock stays transparent; keep this test in its own file.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit aae85e8, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
