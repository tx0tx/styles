---
id: T-0252
title: Run axe while each non-click popup is open
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: [T-0021, T-0023, T-0311]
awaits: []
lanes: []
touches: [packages/styles/src/components/tooltip/tooltip.test.tsx, packages/styles/src/components/hover-card/hover-card.test.tsx, packages/styles/src/components/context-menu/context-menu.test.tsx, packages/styles/src/components/toast/toast.test.tsx, packages/styles/src/components/command-palette/command-palette.test.tsx, packages/styles/src/components/lightbox/lightbox.test.tsx]
reuses: []
profile: ""
relates_to: [T-0251]
derived_from: "E-003 proven-when: axe suites pass including open popups"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0021, T-0023, T-0311]
---

## Outcome
Every example of a popup that opens on focus, hover, right-click or a plain button is checked by axe while that popup is open.

## Out of scope
- Popups opened by clicking an element with `aria-haspopup` or a closed `button[aria-expanded]` — the generated pass in T-0251.
- Submenus inside an open ContextMenu — first level only.
- Changing any example or component: if a test here finds a violation, do not skip or weaken it and do not fix the example in this task. Stop, leave the work uncommitted, and report the example name and the exact violation string; the owner files and orders the bug task. (The grooming probe on 2026-11-29 found no violations in any of these examples.)

## Acceptance criteria
- AC1. Given each example exported by `tooltip.examples.tsx`, when the first trigger receives keyboard focus (`user.tab()`) and an element with `role="tooltip"` is in the document, then `axeViolations(document.body)` returns `[]`. Positive control: in the same file, a fixture `<Tooltip><TooltipTrigger aria-label="Archive">A</TooltipTrigger><TooltipContent><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" /></TooltipContent></Tooltip>` opened the same way (`user.tab()`, then `findByRole("tooltip")`) makes the same `axeViolations(document.body)` observer return an entry starting `"image-alt:"`, proving the portalled popup is scanned; AC2 to AC5 use the same observer on `document.body`.
- AC2. Given each example exported by `hover-card.examples.tsx`, when the first link is hovered and `.jp-hover-card` is in the document, then `axeViolations(document.body)` returns `[]`.
- AC3. Given each example exported by `context-menu.examples.tsx`, when the element whose text starts with "Right-click" receives a right-click and `role="menu"` is in the document, then `axeViolations(document.body)` returns `[]`.
- AC4. Given each example exported by `toast.examples.tsx` and `command-palette.examples.tsx`, when the example's first button is clicked and the popup is in the document (`.jp-toast` for Toast, `role="dialog"` for CommandPalette), then `axeViolations(document.body)` returns `[]`.
- AC5. Given the Lightbox `Controlled` example, when its "Open at photo 3" button is clicked and `role="dialog"` is in the document, then `axeViolations(document.body)` returns `[]`.

## Cases not decided here
- An example that adds a second trigger later: only the first trigger of each example is opened here; a later example with differently-behaving triggers needs its own case added to these tests (the `it.each` over the module picks the new example up automatically, but always opens the first trigger).
- Toast examples that raise several toasts (`Positions`): only the toast raised by the first button is checked.

## Tests to write first
Write the AC1 positive control first. The per-example tests (AC1 to AC5) are regression guards: the grooming probe found no violations on 2026-11-29, so once each exists it passes at once; what each guards against is its axe assertion turning non-empty. The positive control is what proves the shared observer (`axeViolations(document.body)`) reaches portalled popups.
- AC1 (positive control) — "axe sees an open tooltip's content" — `packages/styles/src/components/tooltip/tooltip.test.tsx`, vitest project `styles` — asserts `expect((await axeViolations(document.body)).some((v) => v.startsWith("image-alt:"))).toBe(true)` — a new test; T-0021 (done) already gives the popup `role="tooltip"`, so it passes once written. Prove it can fail before moving on: temporarily add `alt=""` to the fixture's `<img>`, run `make test FILTER=tooltip`, see this test fail (`expected false to be true`: no `image-alt:` entry), then remove the `alt` again. It would also fail if `document.body` did not include the portal.
- AC1 — `it.each(EXAMPLES)("example %s passes axe with its tooltip open", …)` — same file — asserts `expect(await axeViolations(document.body)).toEqual([])` — fails until written because the test does not exist (regression guard).
- AC2 — `it.each(EXAMPLES)("example %s passes axe with its preview open", …)` — `hover-card.test.tsx` — asserts `expect(await axeViolations(document.body)).toEqual([])` — regression guard, as above.
- AC3 — `it.each(EXAMPLES)("example %s passes axe with its menu open", …)` — `context-menu.test.tsx` — asserts `expect(await axeViolations(document.body)).toEqual([])` — regression guard, as above.
- AC4 — `it.each(EXAMPLES)("example %s passes axe with its toast shown", …)` in `toast.test.tsx` and `it.each(EXAMPLES)("example %s passes axe with the palette open", …)` in `command-palette.test.tsx` — each asserts `expect(await axeViolations(document.body)).toEqual([])` — regression guards, as above.
- AC5 — "the Controlled example passes axe with the viewer open" — `lightbox.test.tsx` — asserts `expect(await axeViolations(document.body)).toEqual([])` — regression guard, as above.

## Provides
- Behaviour tests covering every non-click popup example with axe while open, so that, together with T-0251, every popup example in the library is checked open.

## Relies on
- T-0021 — `TooltipContent` renders its popup with `role="tooltip"` (AC1 waits for it).
- T-0023 — `tools/test-setup.ts` provides inert `ResizeObserver` and `Element.prototype.scrollIntoView`, and removes the local stubs from `command-palette.test.tsx`; this task edits the same file after it.
- T-0311 — ordering only: it rewrote `command-palette.examples.tsx` (lucide icons, public names only, checked by its `tools/manifest.ts` guard), which AC4 imports; this task tests that version.
- `axeViolations(container: Element): Promise<string[]>` from `tools/axe.ts` (exists).

## Contract
None: tests only.

## Measurement
- Benchmark: None: 20 extra tests (3 Tooltip examples plus the control, 3 HoverCard, 3 ContextMenu, 5 Toast, 4 CommandPalette, 1 Lightbox); the grooming probe ran all of them in under 5 s.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
None: the tests import the existing example modules (`import * as examples from "./<slug>.examples.tsx"`).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flight 2026-11-29 against the tree after wave 2 (6206121): example counts are Tooltip 3, HoverCard 3,
ContextMenu 3, Toast 5, CommandPalette 4, Lightbox 3 (`Basic`, `Looping`, `Controlled`); every
ContextMenu example's trigger text starts with "Right-click"; Lightbox `Controlled` renders
`Open at photo {index + 1}` with `index` 2; the first button of each Toast and CommandPalette example
is a plain `Button` (CommandPalette's examples now use lucide icons after T-0311, triggers unchanged);
`command-palette.test.tsx` has no local observer stubs. The existing imports match step 2 (`toast`
imports `type ReactNode`, `command-palette` and `lightbox` import `useState`, the other three import
nothing from `"react"`). In a copy of the tree, steps 2–5 applied verbatim typecheck against the
`packages/styles` tsconfig and the six files pass 75/75 (all existing tests plus the 20 new ones); the
positive control fails with `expected false to be true` when the `<img>` gets `alt=""`.

## Build notes
1. Read each test file listed in `touches` first and keep its existing imports, helpers and tests. Read `tools/axe.ts`.
2. In each of the five per-module files (tooltip, hover-card, context-menu, toast, command-palette) add these imports, merging names into imports that already exist (for example add `waitFor` or `screen` to the existing `@testing-library/react` import) and keeping imports sorted:
   ```tsx
   import type { ComponentType } from "react";
   import { axeViolations } from "../../../../../tools/axe.ts";
   import * as examples from "./<slug>.examples.tsx";

   const EXAMPLES = Object.entries(examples) as [string, ComponentType][];
   // Examples keep their own open delays (HoverCard up to 600 ms), so allow longer than the default wait.
   const OPEN_TIMEOUT_MS = 3000;
   ```
   `toast.test.tsx` already imports `type ReactNode` from `"react"`: make that line `import type { ComponentType, ReactNode } from "react";`. `command-palette.test.tsx` already imports `useState` from `"react"`: make that line `import { type ComponentType, useState } from "react";` instead of adding a second `react` import. `tooltip.test.tsx`, `hover-card.test.tsx` and `context-menu.test.tsx` import nothing from `"react"`, so they take the `import type { ComponentType } from "react";` line as written.
3. Add one `it.each` per file, inside a new `describe("<Name> examples", …)` block. HoverCard, in full:
   ```tsx
   describe("HoverCard examples", () => {
     it.each(EXAMPLES)("example %s passes axe with its preview open", async (_name, Example) => {
       const user = userEvent.setup();
       render(<Example />);
       await user.hover(screen.getAllByRole("link")[0] as HTMLElement);
       await waitFor(() => expect(document.querySelector(".jp-hover-card")).not.toBeNull(), {
         timeout: OPEN_TIMEOUT_MS,
       });
       expect(await axeViolations(document.body)).toEqual([]);
     });
   });
   ```
   The other files differ only in the test name (from "Tests to write first") and the open step, which replaces the `user.hover` and `waitFor` lines:
   - Tooltip: `await user.tab();` then `await screen.findByRole("tooltip", {}, { timeout: OPEN_TIMEOUT_MS });`
   - ContextMenu: `await user.pointer({ keys: "[MouseRight]", target: screen.getByText(/^Right-click/) });` then `await screen.findByRole("menu", {}, { timeout: OPEN_TIMEOUT_MS });`
   - Toast: `await user.click(screen.getAllByRole("button")[0] as HTMLElement);` then `await waitFor(() => expect(document.querySelector(".jp-toast")).not.toBeNull(), { timeout: OPEN_TIMEOUT_MS });`
   - CommandPalette: `await user.click(screen.getAllByRole("button")[0] as HTMLElement);` then `await screen.findByRole("dialog", {}, { timeout: OPEN_TIMEOUT_MS });`
4. The Tooltip positive control, in the same `describe("Tooltip examples", …)` block and written before the `it.each`:
   ```tsx
   it("axe sees an open tooltip's content", async () => {
     const user = userEvent.setup();
     render(
       <Tooltip>
         <TooltipTrigger aria-label="Archive">A</TooltipTrigger>
         <TooltipContent>
           <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
         </TooltipContent>
       </Tooltip>,
     );
     await user.tab();
     await screen.findByRole("tooltip", {}, { timeout: OPEN_TIMEOUT_MS });
     expect((await axeViolations(document.body)).some((v) => v.startsWith("image-alt:"))).toBe(true);
   });
   ```
   The `<img>` has no `alt` on purpose: it is the violation the control must see. Biome's `useAltText` rule fires on it, so put `{/* biome-ignore lint/a11y/useAltText: the missing alt is the violation this test must detect */}` on the line above the `<img>`.
5. Lightbox: import only `Controlled` (`import { Controlled } from "./lightbox.examples.tsx";`) plus `axeViolations`, and add:
   ```tsx
   it("the Controlled example passes axe with the viewer open", async () => {
     const user = userEvent.setup();
     render(<Controlled />);
     await user.click(screen.getByRole("button", { name: "Open at photo 3" }));
     await screen.findByRole("dialog");
     expect(await axeViolations(document.body)).toEqual([]);
   });
   ```
   The Lightbox `Basic` and `Looping` examples open from a `DialogTrigger` (`aria-haspopup`), so T-0251 covers them.
6. Run `make test FILTER=tooltip`, `FILTER=hover-card`, `FILTER=context-menu`, `FILTER=toast`, `FILTER=command-palette`, `FILTER=lightbox`, then the gates: `make generate`, `make typecheck`, `make test`, then `make test-react18`, which reinstalls dependencies and needs an unsandboxed run; if that run is not approved, report it as not run.
7. Pitfalls: no sleeps (the timeout is a bound on `waitFor`/`findByRole`, not a wait); one behaviour per test; do not add local observer stubs back to `command-palette.test.tsx` — T-0023 moved them into the shared setup.

## Evidence
- Built by a Sonnet builder from this specification, commit ff1f9cd, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2386 passed. `make test-react18`: 2386 passed.
- `make pack-check`: pass. `make test-consumers`: 3 built. `make mcp-inspect`: stdio and http ok. `make agent-verify-check`: pass. `make test-e2e`: 4 passed. `make generate-check`: pass.
- The independent review of this wave was stopped at the owner's request before it reported.
