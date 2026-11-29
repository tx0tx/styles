---
id: T-0262
title: Fail the suite when component CSS uses a physical side where direction matters
kind: bug
state: draft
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
touches: [packages/styles/src/logical-properties.test.ts, packages/styles/src/components/dialog/dialog.css, packages/styles/src/components/tabs/tabs.css]
reuses: []
profile: ""
relates_to: [T-0263, T-0265]
derived_from: "E-003 proven-when: right-to-left; component contract rule 18 (logical properties so RTL works); grooming grep of component CSS 2026-11-29"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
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
- Comments containing `{` or `}`: comments are stripped before parsing (AC1 fixture has none; build notes step 3 strips them).

## Tests to write first
- AC1 — "finds physical declarations inside rules and at-rules" — `packages/styles/src/logical-properties.test.ts` (new), project `styles` — `expect(physicalDeclarations(FIXTURE)).toEqual([{ selector: ".a", property: "margin-left" }, { selector: ".a", property: "text-align" }, { selector: ".b", property: "right" }])` — fails until implemented because `physicalDeclarations` does not exist.
- AC2 — "uses logical properties wherever direction matters" — same file — `expect(unlisted).toEqual([])`, where `unlisted` is every found `{ file, selector, property }` with no `PHYSICAL_BY_DESIGN` entry of equal `file`, `selector` and `property` — fails until the CSS is fixed with exactly `[{ file: "dialog/dialog.css", selector: ".jp-dialog__close", property: "right" }, { file: "tabs/tabs.css", selector: '.jp-tabs[data-variant="underline"][data-orientation="vertical"] .jp-tabs__indicator', property: "right" }, { file: "tabs/tabs.css", selector: '.jp-tabs[data-variant="underline"][data-orientation="vertical"] .jp-tabs__indicator', property: "left" }]`.
- AC3 — "keeps no stale physical-by-design entries" — same file — `expect(staleEntries(PHYSICAL_BY_DESIGN, found)).toEqual([])`, and the positive control `expect(staleEntries([NOPE], found)).toEqual([NOPE])` with `NOPE = { file: "tabs/tabs.css", selector: ".nope", property: "left", reason: "control" }` — fails until implemented because `staleEntries` does not exist.
- AC4 — "places the dialog close button and the vertical tabs indicator by logical sides" — same file — `expect(css["dialog/dialog.css"]).toMatch(/\.jp-dialog__close \{[^}]*inset-inline-end: var\(--jp-space-4\);/)` and `expect(css["tabs/tabs.css"]).toMatch(/\[data-orientation="vertical"\] \.jp-tabs__indicator \{[^}]*inset-inline-end: 0;[^}]*inset-inline-start: auto;/)` — fails until implemented because both rules still use `right`/`left`.

## Provides
- `packages/styles/src/logical-properties.test.ts` with module-private `physicalDeclarations(css: string): Array<{ selector: string; property: string }>`, `staleEntries(entries: PhysicalByDesign[], found: Array<{ file: string; selector: string; property: string }>): PhysicalByDesign[]`, and `PHYSICAL_BY_DESIGN: PhysicalByDesign[]` where `interface PhysicalByDesign { file: string; selector: string; property: string; reason: string }`.
- Dialog's close button and vertical underline Tabs indicator placed by logical properties.

## Relies on
- None: no task dependency. Reads component CSS with Vite's `import.meta.glob("./components/*/*.css", { query: "?raw", import: "default", eager: true })`, the same API `manifest.test.tsx` uses for examples.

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
All Definition of Ready items hold. Exemplar: none of the same shape (first static CSS guard); the glob copies `packages/styles/src/manifest.test.tsx`.

## Build notes
1. Read `packages/styles/src/manifest.test.tsx` (glob pattern), `components/dialog/dialog.css` (`.jp-dialog__close`, about line 114), `components/tabs/tabs.css` (lines 86-112), and the contract rule 18.
2. Write the test file first. Load the stylesheets once at module level:
   ```ts
   const css: Record<string, string> = Object.fromEntries(
     Object.entries(
       import.meta.glob<string>("./components/*/*.css", { query: "?raw", import: "default", eager: true }),
     ).map(([path, text]) => [path.replace("./components/", ""), text]),
   );
   const found = Object.entries(css).flatMap(([file, text]) =>
     physicalDeclarations(text).map((d) => ({ file, ...d })),
   );
   ```
   `FIXTURE` is the AC1 CSS string verbatim. `staleEntries` returns the entries for which no `found` item has equal `file`, `selector` and `property`. Run `make test FILTER=logical-properties` and see AC1, AC3 (missing functions) and then AC2, AC4 fail as listed.
3. Parser (strip comments, then walk characters):
   ```ts
   const PHYSICAL_PROPERTY =
     /^(?:(?:margin|padding|border|scroll-margin|scroll-padding)-(?:left|right)(?:-(?:width|style|color))?|left|right|border-(?:top|bottom)-(?:left|right)-radius)$/;
   const PHYSICAL_KEYWORD_PROPERTY = /^(?:text-align|float|clear)$/;
   const PHYSICAL_KEYWORD = /^(?:left|right)\b/;
   ```
   Walk the comment-free CSS keeping a selector stack: on `{` push the trimmed, whitespace-collapsed text since the last `{`, `}` or `;`; on `;` or `}` treat the buffered text as a declaration (`property: value`, split on the first `:`) belonging to the top of the stack, then on `}` pop. A declaration is physical when its lower-cased property matches `PHYSICAL_PROPERTY`, or matches `PHYSICAL_KEYWORD_PROPERTY` with a value matching `PHYSICAL_KEYWORD`.
4. `PHYSICAL_BY_DESIGN` entries (selector text exactly as written in the file, whitespace collapsed), each with its reason:
   - `tabs/tabs.css`: `.jp-tabs[data-variant="underline"] .jp-tabs__indicator` `left`, and `.jp-tabs[data-variant="pills"] .jp-tabs__indicator` `left` — "Base UI's --active-tab-left is an offset from the physical left edge, in both directions".
   - `drawer/drawer.css`: `.jp-drawer[data-swipe-direction="left"]` `border-right-width`; `.jp-drawer[data-swipe-direction="right"]` `border-left-width`; `.jp-drawer[data-swipe-direction="up"]` `border-bottom-left-radius` and `border-bottom-right-radius`; `.jp-drawer[data-swipe-direction="down"]` `border-top-left-radius` and `border-top-right-radius` — "swipe direction is already resolved from side and reading direction in drawer.tsx (swipeDirectionFor)".
   - `button/button.css`: `.jp-button__spinner` `border-right-color` — "the gap in a rotating ring; direction does not apply".
   - For each of `tooltip/tooltip.css`, `popover/popover.css`, `hover-card/hover-card.css` with prefix `jp-tooltip`, `jp-popover`, `jp-hover-card`: `.<prefix>__arrow::before` `left` ("centres the arrow; paired with a -50% translate"), `.<prefix>__arrow[data-side="left"]` `right`, `.<prefix>__arrow[data-side="right"]` `left` ("Floating UI's data-side is the physical side").
   Run AC2: the only unlisted findings must be the three in AC2's test line (grooming re-ran this exact parser over the stylesheets on 2026-11-29: 21 declarations, the 18 above plus those three). Anything else means a stylesheet changed since grooming: stop and report it rather than adding it to the list.
5. Fix the two: in `dialog.css` replace `right: var(--jp-space-4);` with `inset-inline-end: var(--jp-space-4);`. In `tabs.css`, in `.jp-tabs[data-variant="underline"][data-orientation="vertical"] .jp-tabs__indicator`, replace `right: 0;` and `left: auto;` with `inset-inline-end: 0;` and `inset-inline-start: auto;` (the more specific vertical rule overrides the base rule's `left: 0` in left-to-right, and in right-to-left both resolve to the left edge).
6. Browser check: `make gallery`, once with the top-bar theme toggle on light and once on dark. http://localhost:5173/#/components/dialog: open the `Confirmation` example's dialog; the close button (X) sits in the top-right corner, `var(--jp-space-4)` from the top and right edges, as before the change. http://localhost:5173/#/components/tabs, the `Vertical` example (underline variant by default): the 2 px indicator bar sits on the right edge of the tab list, next to the panel, as before. Then in DevTools set `dir="rtl"` on that example's `.g-preview` element (Elements panel, edit attribute) and on `<html>` for the dialog (`document.documentElement.dir = "rtl"` in the console, since the dialog is portalled to `body`): the close button moves to the top-left corner and the tabs indicator to the left edge of the tab list.
7. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`.
