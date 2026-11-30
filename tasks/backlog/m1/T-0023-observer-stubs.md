---
id: T-0023
title: Give every test inert layout observers from the shared setup
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [tools/test-setup.ts, packages/styles/src/test-setup.test.ts, packages/styles/src/components/carousel/carousel.tsx, packages/styles/src/components/carousel/carousel.test.tsx, packages/styles/src/components/command-palette/command-palette.test.tsx, packages/styles/src/components/sticky/sticky.test.tsx, CLAUDE.md]
reuses: []
profile: ""
relates_to: [T-0264]
derived_from: "CLAUDE.md gotcha: jsdom lacks IntersectionObserver, ResizeObserver and scrollIntoView; component tests stub them locally"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: []
---

## Outcome
The generated suite and every component test run observer-based components, such as Carousel with Embla active, without a local stub.

## Out of scope
- Fakes that fire observer callbacks (Sticky's `FakeObserver`, TableOfContents' `StubObserver`): they drive behaviour under test and stay local.
- Carousel's `offsetWidth`/`offsetHeight`/`offsetLeft`/`offsetTop` spies in `carousel.test.tsx`: they give Embla a geometry and stay local.
- The `scrollIntoView?.()` / `typeof element.scrollIntoView === "function"` guards in `thumbnail-strip.tsx:65` and `sub-nav.tsx:39`: harmless defensive code in components, left as is; their "jsdom lacks it" comments become inaccurate but are not wrong about other environments. No task.
- Passing the reading direction to Embla — T-0264.

## Acceptance criteria
- AC1. Given `tools/test-setup.ts` has run, when a test reads `window.IntersectionObserver`, `window.ResizeObserver` and `Element.prototype.scrollIntoView`, then each is a function, and an observer constructed with a callback has `observe`, `unobserve` and `disconnect` methods that return `undefined` and a `takeRecords()` that returns `[]`.
- AC2. Given `carousel.test.tsx` with its local `IntersectionObserver`/`ResizeObserver` stubs removed (the `NoopObserver` class and the two `vi.stubGlobal` lines), when its tests run, then all pass, including "moves to the next and previous slide with the buttons", which needs Embla active.
- AC3. Given `IntersectionObserver` is stubbed to `undefined` with `vi.stubGlobal`, when the Carousel `Gallery` fixture renders, then it shows four dots and pressing "Next slide" leaves the first dot current (Embla stays inactive instead of throwing).
- AC4. Given `command-palette.test.tsx` with its local `scrollIntoView` assignment and `ResizeObserver` stub removed (the whole `beforeAll` block), when its tests run, then all pass.

## Cases not decided here
- A browser that defines `IntersectionObserver` but not `ResizeObserver` (old engines): Carousel's guard checks all three names, as today (AC3 covers one missing).
- `MutationObserver`: jsdom implements it; not stubbed.
- The docs project (`apps/gallery/src/**/*.test.tsx`) also loads `tools/test-setup.ts`, so gallery tests get the same stubs; no gallery test stubs observers today (checked), so nothing changes there.

## Tests to write first
Run each file with `make test FILTER=<file name part>` (`test-setup`, `carousel`, `command-palette`). Write AC1 first.
- AC1 — "gives jsdom inert observers and scrollIntoView" — `packages/styles/src/test-setup.test.ts` (new), project `styles`, imports `describe, expect, it` from `"vitest"`. Asserts `typeof window.IntersectionObserver`, `typeof window.ResizeObserver` and `typeof Element.prototype.scrollIntoView` each `toBe("function")`; then for `const observer = new window.ResizeObserver(() => {})` and `const intersection = new window.IntersectionObserver(() => {})` with `const target = document.createElement("div")`, asserts `observer.observe(target)`, `observer.unobserve(target)`, `observer.disconnect()` and the same three on `intersection` each `toBeUndefined()`, and `intersection.takeRecords()` `toEqual([])`. Fails before because `typeof window.IntersectionObserver` is `"undefined"` in jsdom.
- AC2 — the existing `moves to the next and previous slide with the buttons` in `carousel.test.tsx`, unchanged, run after deleting the `NoopObserver` class and the two `vi.stubGlobal` lines from its `beforeEach`. Its assertions are `current()` `toBe(0)`, then `toBe(1)` after "Next slide", then `toBe(0)` after "Previous slide". Fails before (with the stubs deleted and no shared stub) because Embla stays inactive (`REQUIRED_OBSERVERS` missing), so after "Next slide" `current()` is still `0`; the whole file must then pass.
- AC3 — new "renders every slide and stays put without observers" in `carousel.test.tsx`: first line `vi.stubGlobal("IntersectionObserver", undefined);`, renders `<Gallery />`, asserts `screen.getAllByRole("button", { name: /Go to slide/ })` has length `4`, clicks "Next slide", asserts `current()` `toBe(0)`. It passes while no shared stub exists (jsdom has no `ResizeObserver`, so the guard is false anyway); it fails once Build notes 3 adds the shared stubs and before Build notes 4 changes the guard, because `name in globalThis` is true for a global stubbed to `undefined`, so Embla calls `new IntersectionObserver(...)` and the test fails with `TypeError: IntersectionObserver is not a constructor` (checked 2026-11-29 in a scratch copy: that is the only failing test in the four files at that point).
- AC4 — the existing tests of `command-palette.test.tsx`, unchanged, run after deleting the whole `beforeAll` block (and `beforeAll` from the `vitest` import); passes when every test in the file passes. Fails before (with the block deleted and no shared stub) because cmdk calls `scrollIntoView` and `new ResizeObserver`, which throw `TypeError` in jsdom (comment in that file).

## Provides
- `tools/test-setup.ts` defines, only where missing, `window.IntersectionObserver`, `window.ResizeObserver` (an inert class) and `Element.prototype.scrollIntoView` (a no-op), for the `styles` and `docs` vitest projects (AC1).
- Carousel's Embla guard treats a global set to `undefined` as missing (`typeof globalThis[name] === "function"`) (AC3).
- `carousel.test.tsx` and `command-palette.test.tsx` without local observer or `scrollIntoView` stubs (AC2, AC4); T-0252 edits `command-palette.test.tsx` after this.

## Relies on
- None: no task dependency.

## Contract
None: test setup and one internal guard. Carousel's public props and rendered output in browsers are unchanged (every browser defines the three observers as functions).

## Measurement
- Benchmark: None: test setup only.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
None: AC1 uses a `document.createElement("div")`; AC2, AC3 and AC4 use the existing fixtures in those test files (`Gallery` in `carousel.test.tsx`, `Fixture` in `command-palette.test.tsx`).

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `tools/test-setup.ts`, `carousel.tsx` (lines 27 and 145-157), `carousel.test.tsx` (lines 1-50), `command-palette.test.tsx` (lines 1-30), `sticky.test.tsx` (whole). Pattern: the existing `window.matchMedia` stub at the end of `tools/test-setup.ts`.
2. Write AC1's test file and AC3's test first; delete the local stubs named in AC2 and AC4; run `make test FILTER=test-setup`, `FILTER=carousel`, `FILTER=command-palette` and see AC1, AC2 and AC4 fail as above (AC3 passes at this point; see its test).
3. In `tools/test-setup.ts`, after the `matchMedia` block:
   ```ts
   // jsdom implements none of these. Components that measure layout get inert stand-ins so they mount as in a
   // browser; tests that need an observer to report something stub their own.
   class InertObserver {
     observe() {}
     unobserve() {}
     disconnect() {}
     takeRecords() {
       return [];
     }
   }
   if (!window.IntersectionObserver)
     window.IntersectionObserver = InertObserver as unknown as typeof IntersectionObserver;
   if (!window.ResizeObserver)
     window.ResizeObserver = InertObserver as unknown as typeof ResizeObserver;
   if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
   ```
   Run `make test FILTER=carousel` and see AC3 fail with `TypeError: IntersectionObserver is not a constructor` while every other carousel test passes.
4. In `carousel.tsx` change the `active` option to `REQUIRED_OBSERVERS.every((name) => typeof globalThis[name] === "function")` and keep its comment. In `carousel.test.tsx` delete the `NoopObserver` class, the two `vi.stubGlobal` lines in `beforeEach` and the comment's "and needs the three observers, none of which jsdom provides. Stubbing them gives" wording (reword the comment to "Embla measures slides with offset* properties, which jsdom reports as 0. These spies give it a 300px track (a flex container, so as wide as the viewport) holding four 300px slides that overflow it."), add AC3's test, add `afterEach(() => vi.unstubAllGlobals());` at the top level after `beforeEach` (as `sticky.test.tsx` does), and add `afterEach` to the `vitest` import.
5. In `sticky.test.tsx`, the test "renders without IntersectionObserver" now runs with the shared stub present: add `vi.stubGlobal("IntersectionObserver", undefined);` as its first line so it still tests what its name says (`sticky.tsx:27` checks `typeof IntersectionObserver === "undefined"`).
6. In `CLAUDE.md` (Gotchas; the bullet that starts "jsdom lacks", lines 28-29, wrapped across two lines) replace only its first sentence "jsdom lacks `IntersectionObserver`, `ResizeObserver` and `scrollIntoView`; component tests stub them locally." with "jsdom lacks `IntersectionObserver`, `ResizeObserver` and `scrollIntoView`; `tools/test-setup.ts` gives every test inert versions. Stub your own only when a test needs the observer to report something."
   Leave the bullet's second sentence (today "Open popups are invisible to the generated axe suite: test them in behaviour tests.", or T-0251's replacement of it) as it is. Keep lines within 100 columns.
7. Gates: `make generate`, `make typecheck`, `make test`, `make test-react18` (unsandboxed; it needs the owner's approval at the permission prompt; if refused, report it as "not run: unsandboxed run not approved" and do not mark the task done). The grooming probe rendered every example and ran axe with these stubs active: no violations, no errors; Carousel examples render one dot under Embla with jsdom's zero geometry (they rendered five before), which no generated test checks.
8. Pitfalls: `restoreMocks: true` (vitest config) does not undo `vi.stubGlobal`; always pair it with `vi.unstubAllGlobals()` in `afterEach`.

## Evidence
- Built by a Haiku builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
