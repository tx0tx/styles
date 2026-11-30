---
id: T-0265
title: Check components in right-to-left layout or forced colours with automated tests
kind: bug
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: T-0024
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/internal/arrow-key.ts, packages/styles/src/components/tree/tree.tsx, packages/styles/src/components/tree/tree.meta.ts, packages/styles/src/components/tree/tree.test.tsx, packages/styles/src/components/kanban/kanban.tsx, packages/styles/src/components/kanban/kanban.meta.ts, packages/styles/src/components/kanban/kanban.test.tsx, packages/styles/manifest.generated.json, tools/forced-colors.test.ts]
reuses: []
profile: ""
relates_to: [T-0201, T-0251, T-0261, T-0262, T-0263, T-0264]
derived_from: "draft T-0024: every component is known to work in right-to-left layout and Windows high-contrast mode; the browser walk was replaced by automated checks on 2026-11-30 after the owner stopped browser testing and T-0201 (visual regression) was cancelled"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
A component whose arrow keys ignore a right-to-left layout, or whose state styling has no forced-colours rule, fails `make test` instead of waiting for a browser review.

## Out of scope
- A walk of the gallery in a browser, screenshots, or forced-colours emulation: the owner stopped browser testing, and T-0201 (visual regression) is cancelled.
- Physical CSS properties (T-0262, `tools/logical-properties.test.ts`), unmirrored chevrons (T-0263, `tools/rtl-icons.test.ts`), Carousel scroll direction (T-0264): already guarded.
- Components whose horizontal arrow keys already follow the reading direction, checked on 2026-11-30: Tabs, Slider, Menu submenus (Base UI, through `DirectionProvider`), Compare, Lightbox, Resizable (computed `direction`), Carousel (T-0264).
- Heatmap and ColorPicker arrow keys: they move over an SVG grid or a colour area that is not mirrored in right-to-left layout, so physical arrows are correct.
- Whether chart series stay distinguishable in forced colours: needs a rendered browser; not decided by an automated test here.

## Acceptance criteria
- AC1. Given a Tree inside `<div dir="rtl">` with focus on the collapsed branch "src", when ArrowLeft is pressed, then "src" has `aria-expanded="true"`, and when ArrowRight is pressed next, then it has `aria-expanded="false"`.
- AC2. Given the Kanban test board inside `<div dir="rtl">`, when "Write docs" is picked up with Enter and ArrowLeft is pressed, then column "To do" holds `["Fix login"]` and column "Doing" holds `["Write docs", "Ship v2"]`.
- AC3. Given the same right-to-left board, when "Ship v2" is picked up with Enter and ArrowRight is pressed, then "To do" holds `["Ship v2", "Write docs", "Fix login"]` and "Doing" holds `[]`.
- AC4. Given the Tree and Kanban component metadata, when their `a11y` notes are joined, then each contains "In a right-to-left layout Arrow Left and Right swap."
- AC5. Given every component stylesheet, when a rule outside `@media (forced-colors: active)` sets `background`, `background-color` or `box-shadow` on a selector naming a state (`data-selected`, `data-checked`, `data-highlighted`, `data-pressed`, `data-current`, `data-today`, `data-in-range`, `data-range-start`, `data-range-end`, `data-active`, `data-state`, `aria-selected`, `aria-current`, `aria-checked`, `aria-pressed`, `:checked`), then that state's text appears inside the same file's forced-colors block, so `statesMissingForcedColors` returns `[]` for every file. Positive control: the same function over `FIXTURE` (a `[data-selected]` rule covered by a forced-colors rule and an `[aria-current="page"]` box-shadow rule that is not) returns `["aria-current"]`.

## Cases not decided here
- An element that is right-to-left only through `DirectionProvider`, with no `dir` attribute: Tree and Kanban read the computed CSS `direction` (as Compare, Lightbox and Resizable do), so they follow `dir`, which is what mirrors their layout; `DirectionProvider` without `dir` is not a supported setup (carousel a11y note: wrap right-to-left apps in it as well as setting `dir`).
- A state painted by `outline`, `border` or `color` only: forced colours keeps those visible, so AC5 does not ask for a rule.
- A state attribute not in AC5's list: not checked; a new component adding one extends `STATE`.

## Tests to write first
- AC1 — "expands a branch with ArrowLeft and collapses it with ArrowRight" — `packages/styles/src/components/tree/tree.test.tsx`, new `describe("Tree in a right-to-left layout")`, run with `make test FILTER=tree.test` — `expect(item("src").getAttribute("aria-expanded")).toBe("true")` after `{ArrowLeft}`, then `.toBe("false")` after `{ArrowRight}` — fails before because Tree reads `event.key` directly, so ArrowLeft on a collapsed root does nothing and the value stays `"false"` (seen 2026-11-30).
- AC2 — "moves a held card to the next column with ArrowLeft" — `packages/styles/src/components/kanban/kanban.test.tsx`, new `describe("Kanban in a right-to-left layout")`, `make test FILTER=kanban.test` — `expect(titlesIn("To do")).toEqual(["Fix login"])` and `expect(titlesIn("Doing")).toEqual(["Write docs", "Ship v2"])` — fails before because ArrowLeft targets column index −1, so nothing moves and "To do" stays `["Write docs", "Fix login"]`.
- AC3 — "moves a held card back to the previous column with ArrowRight" — same describe — `expect(titlesIn("To do")).toEqual(["Ship v2", "Write docs", "Fix login"])` and `expect(titlesIn("Doing")).toEqual([])` — fails before because ArrowRight moves "Ship v2" to "Done", so "Doing" is `[]` but "To do" stays `["Write docs", "Fix login"]`.
- AC4 — "documents the swapped arrow keys in the a11y notes" — one test in each of the two new describes — `expect(treeMeta.a11y.join(" ")).toContain("In a right-to-left layout Arrow Left and Right swap.")` and the same with `kanbanMeta` — fails before because neither meta file has the sentence.
- AC5 — "finds a state painted only by background or box-shadow with no forced-colors rule" and "gives every state painted by background or box-shadow a forced-colors rule" — `tools/forced-colors.test.ts` (new), vitest project `tools`, `make test FILTER=forced-colors` — `expect(statesMissingForcedColors(FIXTURE)).toEqual(["aria-current"])` and `expect(missing).toEqual([])` — fails before because the file and `statesMissingForcedColors` do not exist (a scan of every stylesheet on 2026-11-30 found no missing state, so the second assertion is a standing guard; the first is its positive control).

## Provides
- `readingArrowKey(key: string, element: Element): string` in `packages/styles/src/internal/arrow-key.ts` (not exported from the package): returns `key`, with `"ArrowLeft"` and `"ArrowRight"` swapped when `getComputedStyle(element).direction === "rtl"` (AC1, AC2, AC3).
- Tree and Kanban horizontal arrow keys follow the reading direction (AC1, AC2, AC3), documented in their `a11y` notes (AC4).
- `tools/forced-colors.test.ts` with module-private `statesMissingForcedColors(css: string): string[]` (sorted state names) guarding contract rule 8 for every component stylesheet (AC5).

## Relies on
- `COMPONENTS_DIR: string` and `componentSlugs(): string[]` from `tools/lib.ts` (exist on main), and the vitest project `tools` (`include: ["tools/*.test.ts"]`, in `vitest.config.ts`).
- Tree (`packages/styles/src/components/tree/`) and Kanban (`packages/styles/src/components/kanban/`) as on main 2026-11-30, including the test helpers `item`, `Board`, `card` and `titlesIn` in their test files.

## Contract
None: no export, prop, class, token or CSS variable changes. Behaviour change in right-to-left layouts only (Tree and Kanban ArrowLeft/ArrowRight swap); ships as `fix:`. The manifest's Tree and Kanban `a11y` notes gain one sentence each.

## Measurement
- Benchmark: None: a seven-line helper; `make pack-check` is the size gate (main entry 113.5 kB gzip, AGENTS.md). Passed in pre-flight.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline `FIXTURE` string in `tools/forced-colors.test.ts`, exactly as in build note 6. The Kanban board `BOARD` already in `kanban.test.tsx`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Rewritten 2026-11-30 from a browser-walk spike: the owner stopped browser testing and T-0201 is cancelled, so acceptance is jsdom tests plus a CSS-parse guard. What was left automatable was checked first: a grep of component `.tsx` for `ArrowLeft`/`ArrowRight` found custom handlers in carousel, color-picker, compare, heatmap, kanban, lightbox, menu, menubar, resizable and tree; Tree and Kanban are the only ones whose layout mirrors but whose keys do not. jsdom probes inside `DirectionProvider` plus `dir="rtl"` confirmed Tree and Kanban fail, Tabs, Slider and Menu submenus pass, and jsdom computes `direction: rtl` from a `dir` attribute.
- Forced colours: a scan with AC5's rule over all 149 stylesheets found no uncovered state (98 have a forced-colors block; the rest paint state with no background or shadow).
- Pre-flight 2026-11-30 in a copy of main plus T-0261, T-0372 and T-0434: build notes applied as written; each new test seen to fail before (AC1 1, AC2/AC3 2, AC4 2 failures) and pass after; `make test` 2568 passed; `make typecheck` pass; `make lint` reports nothing in the touched files; `make pack-check` pass; `make generate` changes only `manifest.generated.json` (two a11y lines).
- No dependencies: everything used is on main. The touched files overlap no wave-9 task except the regenerated manifest, which `make generate` rewrites on merge.
- Exemplar: T-0262 (`tools/logical-properties.test.ts`, a disk-reading CSS guard in `tools/`) for AC5; Compare's `getComputedStyle(...).direction === "rtl"` key swap for AC1–AC3.

## Build notes
1. Read `.claude/skills/new-component/references/contract.md` rules 8, 14 and 18 and `tasks/lessons.md`.
2. Write the tests first. In `packages/styles/src/components/tree/tree.test.tsx`, add `import treeMeta from "./tree.meta.ts";` directly above `import { Tree, TreeItem } from "./tree.tsx";`, and append at the end of the file:
   ```tsx

   describe("Tree in a right-to-left layout", () => {
     it("expands a branch with ArrowLeft and collapses it with ArrowRight", async () => {
       render(
         <div dir="rtl">
           <Tree aria-label="Files">
             <TreeItem value="src" label="src">
               <TreeItem value="button" label="button.tsx" />
             </TreeItem>
           </Tree>
         </div>,
       );
       await userEvent.tab();
       await userEvent.keyboard("{ArrowLeft}");
       expect(item("src").getAttribute("aria-expanded")).toBe("true");
       await userEvent.keyboard("{ArrowRight}");
       expect(item("src").getAttribute("aria-expanded")).toBe("false");
     });

     it("documents the swapped arrow keys in the a11y notes", () => {
       expect(treeMeta.a11y.join(" ")).toContain(
         "In a right-to-left layout Arrow Left and Right swap.",
       );
     });
   });
   ```
3. In `packages/styles/src/components/kanban/kanban.test.tsx`, add `import kanbanMeta from "./kanban.meta.ts";` directly above `import { Kanban, type KanbanColumnData } from "./kanban.tsx";`, and append at the end of the file:
   ```tsx

   describe("Kanban in a right-to-left layout", () => {
     it("moves a held card to the next column with ArrowLeft", async () => {
       render(
         <div dir="rtl">
           <Board />
         </div>,
       );
       card("Write docs").focus();
       await userEvent.keyboard("{Enter}{ArrowLeft}");
       expect(titlesIn("To do")).toEqual(["Fix login"]);
       expect(titlesIn("Doing")).toEqual(["Write docs", "Ship v2"]);
     });

     it("moves a held card back to the previous column with ArrowRight", async () => {
       render(
         <div dir="rtl">
           <Board />
         </div>,
       );
       card("Ship v2").focus();
       await userEvent.keyboard("{Enter}{ArrowRight}");
       expect(titlesIn("To do")).toEqual(["Ship v2", "Write docs", "Fix login"]);
       expect(titlesIn("Doing")).toEqual([]);
     });

     it("documents the swapped arrow keys in the a11y notes", () => {
       expect(kanbanMeta.a11y.join(" ")).toContain(
         "In a right-to-left layout Arrow Left and Right swap.",
       );
     });
   });
   ```
   Run `make test FILTER=tree.test` (expect 2 failures) and `make test FILTER=kanban.test` (expect 3 failures).
4. Create `packages/styles/src/internal/arrow-key.ts`, exactly:
   ```ts
   /** The arrow key as seen in left-to-right terms: ArrowLeft and ArrowRight swap inside a right-to-left layout. */
   export function readingArrowKey(key: string, element: Element): string {
     if (getComputedStyle(element).direction !== "rtl") return key;
     if (key === "ArrowLeft") return "ArrowRight";
     if (key === "ArrowRight") return "ArrowLeft";
     return key;
   }
   ```
5. Use it:
   - `tree/tree.tsx`: add `import { readingArrowKey } from "../../internal/arrow-key.ts";` directly above `import { cx } from "../../internal/cx.ts";`. In `handleKeyDown`, replace `switch (event.key) {` with `switch (readingArrowKey(event.key, element)) {`.
   - `kanban/kanban.tsx`: add the same import directly above `import { cx } from "../../internal/cx.ts";`. In the `keyDown` handler, replace `const draft = keyboardMove(held, event.key);` with `const draft = keyboardMove(held, readingArrowKey(event.key, event.currentTarget));`.
   - `tree/tree.meta.ts`: in the a11y string ending `Arrow Left collapses it or moves to the parent, Enter and Space select.`, append ` In a right-to-left layout Arrow Left and Right swap.` inside the same string.
   - `kanban/kanban.meta.ts`: in the a11y string ending `Enter or Space drops it and Escape cancels. Leaving the card cancels the move.`, append ` In a right-to-left layout Arrow Left and Right swap.` inside the same string.
   Run `make generate`, then `make test FILTER=tree.test` and `make test FILTER=kanban.test`: all pass.
6. Create `tools/forced-colors.test.ts`, exactly:
   ```ts
   import { readFileSync } from "node:fs";
   import { join } from "node:path";
   import { describe, expect, it } from "vitest";
   import { COMPONENTS_DIR, componentSlugs } from "./lib.ts";

   const FORCED_COLORS_BLOCK = /@media\s*\(forced-colors:\s*active\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g;
   const RULE = /([^{}]*)\{([^{}]*)\}/g;
   const PAINTS_STATE = /(?:^|[;\s])(?:background|background-color|box-shadow)\s*:/;
   const STATE =
     /data-(?:selected|checked|highlighted|pressed|current|today|in-range|range-start|range-end|active|state)|aria-(?:selected|current|checked|pressed)|:checked/g;

   /** State selectors painted only by background or box-shadow that the file's forced-colors rules never name. */
   function statesMissingForcedColors(css: string): string[] {
     const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
     const forced = [...source.matchAll(FORCED_COLORS_BLOCK)].map((match) => match[1]).join("\n");
     const rest = source.replace(FORCED_COLORS_BLOCK, "");
     const missing = new Set<string>();
     for (const [, selector = "", body = ""] of rest.matchAll(RULE)) {
       if (!PAINTS_STATE.test(body)) continue;
       for (const [state] of selector.matchAll(STATE)) {
         if (!forced.includes(state)) missing.add(state);
       }
     }
     return [...missing].sort();
   }

   // Read from disk: vitest replaces imported CSS, `?raw` included, with an empty string.
   const css: Record<string, string> = Object.fromEntries(
     componentSlugs().map((slug) => [
       `${slug}/${slug}.css`,
       readFileSync(join(COMPONENTS_DIR, slug, `${slug}.css`), "utf8"),
     ]),
   );

   const FIXTURE =
     '.a[data-selected] { background: red } .b[aria-current="page"] { box-shadow: 0 0 1px } @media (forced-colors: active) { .a[data-selected] { outline: 1px solid Highlight } }';

   describe("forced colours", () => {
     it("finds a state painted only by background or box-shadow with no forced-colors rule", () => {
       expect(statesMissingForcedColors(FIXTURE)).toEqual(["aria-current"]);
     });

     it("gives every state painted by background or box-shadow a forced-colors rule", () => {
       const missing = Object.entries(css).flatMap(([file, text]) =>
         statesMissingForcedColors(text).map((state) => `${file} ${state}`),
       );
       expect(missing).toEqual([]);
     });
   });
   ```
   Run `make test FILTER=forced-colors`: 2 pass.
7. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`, `make backlog-check`, then `make lint` in an unsandboxed run (Trunk writes to `~/.cache/trunk`). Record each result in `## Evidence`. Commit as `fix: follow the reading direction in Tree and Kanban arrow keys`.

## Evidence
- Built by a Sonnet builder from this specification, commit 86e7d79, 2026-11-30.
- Tree and Kanban RTL tests failed before the fix and pass after. `tools/forced-colors.test.ts` passes, with a failing fixture as its positive control.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2605 passed. `make test-react18`: 2605 passed. `make pack-check`: pass. `make test-consumers`: 3 built. `make generate-check`: pass.
