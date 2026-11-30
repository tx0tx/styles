---
id: T-0262
title: Fail the suite when component CSS uses a physical side where direction matters
kind: bug
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: [T-0006]
awaits: []
lanes: []
touches: [tools/logical-properties.test.ts, packages/styles/src/components/dialog/dialog.css, packages/styles/src/components/tabs/tabs.css]
reuses: []
profile: ""
relates_to: [T-0263, T-0265]
derived_from: "E-003 proven-when: right-to-left; component contract rule 18 (logical properties so RTL works); grooming grep of component CSS 2026-11-29"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0006]
---

## Outcome
`make test` fails whenever a component stylesheet uses a left or right property that is not on a reviewed list of physical-by-design uses.

## Out of scope
- Shorthands whose sides are positional (`margin: 0 0 0 1rem`, `inset: 0 auto 0 0`, four-value `border-radius`): not parsed; a two-or-more-value shorthand with different left and right values is rare in this codebase and is left to review and T-0265.
- `transform: translateX(…)` (drawer slide, toast swipe, marquee, navigation-menu): keyed on physical swipe or activation directions that Base UI or the component already resolve; not matched.
- Mirroring chevron icons — T-0263. Carousel scrolling direction — T-0264.
- Non-component CSS (`base/base.css`, `compat/shadcn.css`): checked in grooming, no physical properties; not covered by the guard.

## Acceptance criteria
- AC1. Given the CSS string `.a { margin-left: 1px; padding-inline: 0; text-align: left } @media (min-width: 1px) { .b { right: 0; text-align: start } }`, when `physicalDeclarations(css)` runs, then it returns exactly `[{ selector: ".a", property: "margin-left" }, { selector: ".a", property: "text-align" }, { selector: ".b", property: "right" }]`.
- AC2. Given every `packages/styles/src/components/*/*.css`, when the guard compares their physical declarations with `PHYSICAL_BY_DESIGN`, then every declaration is on the list. (Today it fails on `.jp-dialog__close { right }` and on the vertical underline tabs indicator `{ right, left }`.)
- AC3. Given `PHYSICAL_BY_DESIGN`, when the guard runs, then every entry matches at least one declaration found in the stylesheets. Positive control: an entry for a selector that does not exist (`{ file: "tabs/tabs.css", selector: ".nope", property: "left" }`) passed to `staleEntries` is returned as stale.
- AC4. Given `dialog.css` and `tabs.css`, when they are read, then the `.jp-dialog__close` rule contains `inset-inline-end: var(--jp-space-4);`, and the `.jp-tabs[data-variant="underline"][data-orientation="vertical"] .jp-tabs__indicator` rule contains `inset-inline-end: 0;` followed later in the same rule by `inset-inline-start: auto;`.

## Cases not decided here
- A new component that legitimately needs a physical side: it adds an entry to `PHYSICAL_BY_DESIGN` with a `reason`, in its own change; reviewers judge the reason.
- `:dir(rtl)` blocks that use physical properties on purpose: none exist today; they would need an entry too.
- Comments containing `{` or `}`: comments are stripped before parsing (AC1 fixture has none; the parser in build notes step 2 strips them).

## Tests to write first
- AC1 — "finds physical declarations inside rules and at-rules" — `tools/logical-properties.test.ts` (new), vitest project `tools` (T-0006), run with `make test FILTER=logical-properties` — `expect(physicalDeclarations(FIXTURE)).toEqual([{ selector: ".a", property: "margin-left" }, { selector: ".a", property: "text-align" }, { selector: ".b", property: "right" }])` — fails before because the step-2 stub of `physicalDeclarations` returns `[]`.
- AC2 — "uses logical properties wherever direction matters" — same file — `expect(unlisted).toEqual([])`, where `unlisted` is every found `{ file, selector, property }` with no `PHYSICAL_BY_DESIGN` entry of equal `file`, `selector` and `property` — fails until the CSS is fixed with exactly `[{ file: "dialog/dialog.css", selector: ".jp-dialog__close", property: "right" }, { file: "tabs/tabs.css", selector: '.jp-tabs[data-variant="underline"][data-orientation="vertical"] .jp-tabs__indicator', property: "right" }, { file: "tabs/tabs.css", selector: '.jp-tabs[data-variant="underline"][data-orientation="vertical"] .jp-tabs__indicator', property: "left" }]`.
- AC3 — "keeps no stale physical-by-design entries" — same file — `expect(staleEntries(PHYSICAL_BY_DESIGN, found)).toEqual([])`, and the positive control `expect(staleEntries([NOPE], found)).toEqual([NOPE])` with `NOPE = { file: "tabs/tabs.css", selector: ".nope", property: "left", reason: "control" }` — fails before because the step-2 stub of `staleEntries` returns every entry, so `staleEntries(PHYSICAL_BY_DESIGN, found)` is not `[]`.
- AC4 — "places the dialog close button and the vertical tabs indicator by logical sides" — same file — `expect(css["dialog/dialog.css"]).toMatch(/\.jp-dialog__close \{[^}]*inset-inline-end: var\(--jp-space-4\);/)` and `expect(css["tabs/tabs.css"]).toMatch(/\[data-orientation="vertical"\] \.jp-tabs__indicator \{[^}]*inset-inline-end: 0;[^}]*inset-inline-start: auto;/)` — fails until implemented because both rules still use `right`/`left`.

## Provides
- `tools/logical-properties.test.ts` with module-private `physicalDeclarations(css: string): Array<{ selector: string; property: string }>`, `staleEntries(entries: PhysicalByDesign[], found: Array<{ file: string; selector: string; property: string }>): PhysicalByDesign[]`, and `PHYSICAL_BY_DESIGN: PhysicalByDesign[]` where `interface PhysicalByDesign { file: string; selector: string; property: string; reason: string }`.
- Dialog's close button and vertical underline Tabs indicator placed by logical properties.

## Relies on
- T-0006 — the vitest project `tools` (`{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }`), which runs `tools/*.test.ts` under `make test`. The test lives in `tools/` because it reads the stylesheets from disk with `node:fs`: vitest replaces every imported CSS file, including raw and glob imports, with an empty string (checked 2026-11-29: `import x from "./dialog.css?raw"` gives `""`), and `packages/styles/tsconfig.json` loads no Node types (TypeScript 7 defaults `types` to `[]`), so `node:fs` does not compile under `packages/styles/src`. `tools/tsconfig.json` has `"types": ["node"]`.
- `COMPONENTS_DIR: string` and `componentSlugs(): string[]` from `tools/lib.ts` (exist).

## Contract
None: no class, token or CSS variable changes. In left-to-right layouts nothing moves; in right-to-left the dialog close button moves to the inline end (left) and the vertical Tabs underline indicator to the inline end (left).

## Measurement
- Benchmark: None: three declarations become logical equivalents of about the same length; `make pack-check` runs as the size gate (40 kB gzip, AGENTS.md).
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline CSS string in the test (AC1); the real component stylesheets (AC2, AC3).

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: none of the same shape (first static CSS guard).
- Pre-flight 2026-11-29 against the tree after wave 1 (which added six brand components and changed
  Carousel): the step-2 parser, run with the pinned Node over every current component stylesheet,
  still finds exactly the 21 declarations of step 4 plus AC2's three, and returns AC1's three entries
  for the fixture. `.jp-dialog__close` (dialog.css line 114) has `right: var(--jp-space-4);` and the
  vertical underline indicator rule (tabs.css line 96) has `right: 0;` and `left: auto;`. The `tools`
  vitest project exists (T-0006, done). The test file skeleton typechecks with Node types.

## Build notes
1. Read `tools/lib.ts` (`COMPONENTS_DIR`, `componentSlugs`), `components/dialog/dialog.css` (`.jp-dialog__close`, about line 114), `components/tabs/tabs.css` (lines 86-112), and the contract rule 18.
2. Write `tools/logical-properties.test.ts` first, in this order (the constants and functions come before the module-level `css` and `found`, which call them at import time):
   ```ts
   import { readFileSync } from "node:fs";
   import { join } from "node:path";
   import { describe, expect, it } from "vitest";
   import { COMPONENTS_DIR, componentSlugs } from "./lib.ts";

   interface PhysicalByDesign {
     file: string;
     selector: string;
     property: string;
     reason: string;
   }

   interface Declaration {
     selector: string;
     property: string;
   }

   const PHYSICAL_PROPERTY =
     /^(?:(?:margin|padding|border|scroll-margin|scroll-padding)-(?:left|right)(?:-(?:width|style|color))?|left|right|border-(?:top|bottom)-(?:left|right)-radius)$/;
   const PHYSICAL_KEYWORD_PROPERTY = /^(?:text-align|float|clear)$/;
   const PHYSICAL_KEYWORD = /^(?:left|right)\b/;

   /** Every declaration of a physical left or right side, with the selector of the rule it is in. */
   function physicalDeclarations(css: string): Declaration[] {
     const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
     const selectors: string[] = [];
     const found: Declaration[] = [];
     let buffer = "";
     const flush = () => {
       const text = buffer.trim();
       buffer = "";
       const colon = text.indexOf(":");
       if (colon < 0) return;
       const property = text.slice(0, colon).trim().toLowerCase();
       const value = text.slice(colon + 1).trim();
       const physical =
         PHYSICAL_PROPERTY.test(property) ||
         (PHYSICAL_KEYWORD_PROPERTY.test(property) && PHYSICAL_KEYWORD.test(value));
       if (physical) found.push({ selector: selectors.at(-1) ?? "", property });
     };
     for (const char of source) {
       if (char === "{") {
         selectors.push(buffer.trim().replace(/\s+/g, " "));
         buffer = "";
       } else if (char === ";") {
         flush();
       } else if (char === "}") {
         flush();
         selectors.pop();
       } else {
         buffer += char;
       }
     }
     return found;
   }

   function staleEntries(
     entries: PhysicalByDesign[],
     found: Array<Declaration & { file: string }>,
   ): PhysicalByDesign[] {
     return entries.filter(
       (entry) =>
         !found.some(
           (item) =>
             item.file === entry.file &&
             item.selector === entry.selector &&
             item.property === entry.property,
         ),
     );
   }

   // Read from disk: vitest replaces imported CSS, `?raw` included, with an empty string.
   const css: Record<string, string> = Object.fromEntries(
     componentSlugs().map((slug) => [
       `${slug}/${slug}.css`,
       readFileSync(join(COMPONENTS_DIR, slug, `${slug}.css`), "utf8"),
     ]),
   );
   const found = Object.entries(css).flatMap(([file, text]) =>
     physicalDeclarations(text).map((declaration) => ({ file, ...declaration })),
   );
   ```
   then `PHYSICAL_BY_DESIGN` exactly as written out in step 4, `const FIXTURE = ".a { margin-left: 1px; padding-inline: 0; text-align: left } @media (min-width: 1px) { .b { right: 0; text-align: start } }";`, `const NOPE: PhysicalByDesign = { file: "tabs/tabs.css", selector: ".nope", property: "left", reason: "control" };`, and one `describe("component stylesheets", …)` holding the four tests above. In the AC2 test, `const unlisted = found.filter((item) => !PHYSICAL_BY_DESIGN.some((entry) => entry.file === item.file && entry.selector === item.selector && entry.property === item.property));` (formatted over several lines as Biome would). In the AC4 test, `css["dialog/dialog.css"]` and `css["tabs/tabs.css"]` are the keys of the module-level `css` record. To see the tests fail first, write the four tests and the `css`/`found` lines with `physicalDeclarations` and `staleEntries` stubbed as `function physicalDeclarations(_css: string): Declaration[] { return []; }` and `function staleEntries(entries: PhysicalByDesign[], _found: Array<Declaration & { file: string }>): PhysicalByDesign[] { return entries; }`; run `make test FILTER=logical-properties` and see AC1 and AC3 fail on the stubs and AC4 fail on `right`/`left` (AC2 passes on the empty stub; it fails once the real parser is in, step 3). (This code was typechecked with `tools/tsconfig.json`'s settings and run on 2026-11-29: it finds exactly the 21 declarations listed in step 4.)
3. Replace the two stubs with the real `physicalDeclarations` and `staleEntries` above, and run `make test FILTER=logical-properties` again: AC1 passes, AC2 fails with exactly the three entries in its test line.
4. `PHYSICAL_BY_DESIGN` entries (selector text exactly as written in the file, whitespace collapsed), each with its reason:
   - `tabs/tabs.css`: `.jp-tabs[data-variant="underline"] .jp-tabs__indicator` `left`, and `.jp-tabs[data-variant="pills"] .jp-tabs__indicator` `left` — "Base UI's --active-tab-left is an offset from the physical left edge, in both directions".
   - `drawer/drawer.css`: `.jp-drawer[data-swipe-direction="left"]` `border-right-width`; `.jp-drawer[data-swipe-direction="right"]` `border-left-width`; `.jp-drawer[data-swipe-direction="up"]` `border-bottom-left-radius` and `border-bottom-right-radius`; `.jp-drawer[data-swipe-direction="down"]` `border-top-left-radius` and `border-top-right-radius` — "swipe direction is already resolved from side and reading direction in drawer.tsx (swipeDirectionFor)".
   - `button/button.css`: `.jp-button__spinner` `border-right-color` — "the gap in a rotating ring; direction does not apply".
   - For each of `tooltip/tooltip.css`, `popover/popover.css`, `hover-card/hover-card.css` with prefix `jp-tooltip`, `jp-popover`, `jp-hover-card`: `.<prefix>__arrow::before` `left` ("centres the arrow; paired with a -50% translate"), `.<prefix>__arrow[data-side="left"]` `right`, `.<prefix>__arrow[data-side="right"]` `left` ("Floating UI's data-side is the physical side").
   Written out (the reasons as named constants, formatted as Biome would):
   ```ts
   const ACTIVE_TAB_OFFSET =
     "Base UI's --active-tab-left is an offset from the physical left edge, in both directions";
   const SWIPE_RESOLVED =
     "swipe direction is already resolved from side and reading direction in drawer.tsx (swipeDirectionFor)";
   const SPINNER_GAP = "the gap in a rotating ring; direction does not apply";
   const ARROW_CENTRE = "centres the arrow; paired with a -50% translate";
   const FLOATING_SIDE = "Floating UI's data-side is the physical side";

   const PHYSICAL_BY_DESIGN: PhysicalByDesign[] = [
     {
       file: "button/button.css",
       selector: ".jp-button__spinner",
       property: "border-right-color",
       reason: SPINNER_GAP,
     },
     {
       file: "drawer/drawer.css",
       selector: '.jp-drawer[data-swipe-direction="left"]',
       property: "border-right-width",
       reason: SWIPE_RESOLVED,
     },
     {
       file: "drawer/drawer.css",
       selector: '.jp-drawer[data-swipe-direction="right"]',
       property: "border-left-width",
       reason: SWIPE_RESOLVED,
     },
     {
       file: "drawer/drawer.css",
       selector: '.jp-drawer[data-swipe-direction="up"]',
       property: "border-bottom-left-radius",
       reason: SWIPE_RESOLVED,
     },
     {
       file: "drawer/drawer.css",
       selector: '.jp-drawer[data-swipe-direction="up"]',
       property: "border-bottom-right-radius",
       reason: SWIPE_RESOLVED,
     },
     {
       file: "drawer/drawer.css",
       selector: '.jp-drawer[data-swipe-direction="down"]',
       property: "border-top-left-radius",
       reason: SWIPE_RESOLVED,
     },
     {
       file: "drawer/drawer.css",
       selector: '.jp-drawer[data-swipe-direction="down"]',
       property: "border-top-right-radius",
       reason: SWIPE_RESOLVED,
     },
     {
       file: "hover-card/hover-card.css",
       selector: ".jp-hover-card__arrow::before",
       property: "left",
       reason: ARROW_CENTRE,
     },
     {
       file: "hover-card/hover-card.css",
       selector: '.jp-hover-card__arrow[data-side="left"]',
       property: "right",
       reason: FLOATING_SIDE,
     },
     {
       file: "hover-card/hover-card.css",
       selector: '.jp-hover-card__arrow[data-side="right"]',
       property: "left",
       reason: FLOATING_SIDE,
     },
     {
       file: "popover/popover.css",
       selector: ".jp-popover__arrow::before",
       property: "left",
       reason: ARROW_CENTRE,
     },
     {
       file: "popover/popover.css",
       selector: '.jp-popover__arrow[data-side="left"]',
       property: "right",
       reason: FLOATING_SIDE,
     },
     {
       file: "popover/popover.css",
       selector: '.jp-popover__arrow[data-side="right"]',
       property: "left",
       reason: FLOATING_SIDE,
     },
     {
       file: "tooltip/tooltip.css",
       selector: ".jp-tooltip__arrow::before",
       property: "left",
       reason: ARROW_CENTRE,
     },
     {
       file: "tooltip/tooltip.css",
       selector: '.jp-tooltip__arrow[data-side="left"]',
       property: "right",
       reason: FLOATING_SIDE,
     },
     {
       file: "tooltip/tooltip.css",
       selector: '.jp-tooltip__arrow[data-side="right"]',
       property: "left",
       reason: FLOATING_SIDE,
     },
     {
       file: "tabs/tabs.css",
       selector: '.jp-tabs[data-variant="underline"] .jp-tabs__indicator',
       property: "left",
       reason: ACTIVE_TAB_OFFSET,
     },
     {
       file: "tabs/tabs.css",
       selector: '.jp-tabs[data-variant="pills"] .jp-tabs__indicator',
       property: "left",
       reason: ACTIVE_TAB_OFFSET,
     },
   ];
   ```
   Run AC2: the only unlisted findings must be the three in AC2's test line (grooming re-ran this exact parser over the stylesheets on 2026-11-29: 21 declarations, the 18 above plus those three). Anything else means a stylesheet changed since grooming: stop and report it rather than adding it to the list.
5. Fix the two: in `dialog.css` replace `right: var(--jp-space-4);` with `inset-inline-end: var(--jp-space-4);`. In `tabs.css`, in `.jp-tabs[data-variant="underline"][data-orientation="vertical"] .jp-tabs__indicator`, replace `right: 0;` and `left: auto;` with `inset-inline-end: 0;` and `inset-inline-start: auto;` (the more specific vertical rule overrides the base rule's `left: 0` in left-to-right, and in right-to-left both resolve to the left edge).
6. Browser check: `make gallery`, once with the top-bar theme toggle on light and once on dark. http://localhost:5173/#/components/dialog: open the `Confirmation` example's dialog; the close button (X) sits in the top-right corner, `var(--jp-space-4)` from the top and right edges, as before the change. http://localhost:5173/#/components/tabs, the `Vertical` example (underline variant by default): the 2 px indicator bar sits on the right edge of the tab list, next to the panel, as before. Then in DevTools set `dir="rtl"` on that example's `.g-preview` element (Elements panel, edit attribute) and on `<html>` for the dialog (`document.documentElement.dir = "rtl"` in the console, since the dialog is portalled to `body`): the close button moves to the top-left corner and the tabs indicator to the left edge of the tab list.
7. Gates: `make generate`, `make typecheck` (`tools/tsconfig.json` covers `tools/*.test.ts`), `make test`, `make pack-check`, then `make lint`, which needs an unsandboxed run; if that run is not approved, report lint as not run.

## Evidence
- Built by a Sonnet builder from this specification, merged after an independent Opus review of the wave-2 diff, commit 0562cc9, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2226 passed. `make test-react18`: 2226 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: stdio and http, 10 tools. `make generate-check`: pass.
