---
id: T-0212
title: Leave chart and marketing rules out of styles.css
kind: chore
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: T-0037
implements: []
depends_on: [T-0201, T-0210, T-0211]
awaits: [D-010]
lanes: []
touches: [tools/entries.ts, packages/styles/src/styles.generated.css, packages/styles/src/stylesheets.test.ts, apps/gallery/src/main.tsx, apps/gallery/vite.config.ts, packages/mcp/src/guide.ts, packages/mcp/src/guide.test.ts, AGENTS.md]
reuses: [T-0210, T-0201]
profile: ""
relates_to: [T-0201]
derived_from: "T-0037: the bundled stylesheet has at least 20% headroom under its gzip budget"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
The bundled stylesheet has at least 20% headroom under its 40 kB gzip budget, so components can keep being added.

## Out of scope
- Building and exporting the extra sheets: T-0210. Docs and MCP text naming the sheets: T-0211 (this
  task only rewrites the one guide sentence the removal makes false, AC6).
- Recording visual baselines: T-0201; this task must not change them.
- Lowering the 40,000-byte budget to lock the headroom in: the budget stays; headroom is the target
  at completion.
- Minifier tuning (merging `forced-colors` media blocks and similar): not needed once the split lands.

## Acceptance criteria
- AC1. Given `make generate`, when `styles.generated.css` is read, then it imports no component whose
  `stylesheetFor(meta)` is not `"styles"`, and still imports every component whose sheet is
  `"styles"`, plus tokens and base.
- AC2. Given `make pack-check`, when it runs, then `packages/styles/dist/styles.css` and
  `packages/styles/dist/styles.unlayered.css` are each at most 32,000 bytes gzipped (expected about
  30,700) and the run exits 0.
- AC3. Given the built `dist/styles.css`, when it is searched, then it contains no `.jp-hero{` and no
  `.jp-candlestick-chart__host`. Positive control: `dist/marketing.css` contains `.jp-hero{` and
  `dist/charts.css` contains `.jp-candlestick-chart__host` (the same search).
- AC4. Given T-0201's committed baselines, when `make test-visual` runs after this change, then it
  exits 0: every chart and marketing component page (for example `#/components/hero` and
  `#/components/candlestick-chart`) renders pixel-identical to its baseline because the gallery
  imports the extra sheets. Positive control: T-0201's AC3 showed the same command fails on a
  one-property change to `badge.css`; here, removing the `charts.css` import from `main.tsx` makes
  `make test-visual FILTER=chart` fail.
- AC5. Given `make test-consumers`, when the three fixture apps build with their current source (they
  render no chart or marketing component), then every fixture build exits 0.
- AC6. Given `perComponentCssSection` in `packages/mcp/src/guide.ts`, when its first block is read,
  then it is prose whose text starts with the sentence in Build notes 5.

## Cases not decided here
None: every component's sheet is decided by T-0210's `stylesheetFor`; AC1 checks both directions.

## Tests to write first
- AC1 — `main sheet leaves out chart and marketing components` —
  `packages/styles/src/stylesheets.test.ts` (T-0210's file; reuse its `MANIFEST` and `importLine`),
  project `styles` — reads `styles.generated.css`, splits it on `"\n"` into `lines`, and asserts
  `expect(lines.filter((line) => line.includes("./components/"))).toEqual(MANIFEST.components.filter((c) => stylesheetFor(c) === "styles").map((c) => c.slug).sort().map(importLine))`
  and that `lines` contains `@import "./tokens/tokens.generated.css" layer(jp.tokens);` and
  `@import "./base/base.css" layer(jp.base);` — fails because `styles.generated.css` still imports
  all 141 components, including `hero` and `candlestick-chart`.
- AC2 — `make pack-check` output, recorded in the report: the lines for
  `packages/styles/dist/styles.css` and `packages/styles/dist/styles.unlayered.css` start with `ok`
  and show a size of at most `32000`, and the run exits 0 — fails before the work because the size
  is about 36,544, above `32000`. (The printed budget stays `40000`; the 32,000 limit is read off the
  size.)
- AC3 — `grep -c '\.jp-hero{' packages/styles/dist/styles.css` and
  `grep -c 'jp-candlestick-chart__host' packages/styles/dist/styles.css` print `0`; the same two
  greps on `dist/marketing.css` and `dist/charts.css` respectively print `1` or more — fails before
  the work because `styles.css` still contains both selectors.
- AC4 — `make test-visual` (T-0201's suite) exits 0 with no baseline file modified
  (`git status --porcelain tools/visual/__screenshots__` prints nothing); positive control: with the
  `charts.css` import temporarily removed from `main.tsx`, `make test-visual FILTER=chart` exits
  non-zero — fails before the gallery imports are added (step 4), because chart and marketing pages
  render unstyled once step 3 drops them from `styles.generated.css`.
- AC5 — `make test-consumers` exits 0 — a regression guard: it holds before the work and fails only
  if the split removes a rule a fixture renders.
- AC6 — `first per-component sentence names the extra sheets` — `packages/mcp/src/guide.test.ts`,
  project `mcp` — `const first = perComponentCssSection.blocks[0];`
  `expect(first?.kind === "prose" && first.text.startsWith(PER_COMPONENT_FIRST_SENTENCE)).toBe(true)`
  with `PER_COMPONENT_FIRST_SENTENCE` declared in the test as the Build notes 5 sentence — fails
  because the text starts with "`styles.css` contains every component." today.

## Provides
- `styles.css` and `styles.unlayered.css` without chart-entry and marketing component rules (AC1, AC3).
- Gallery imports of `@jplimack/styles/charts.css` and `@jplimack/styles/marketing.css`, aliased to
  `packages/styles/src/charts.generated.css` and `marketing.generated.css` (AC4).
- The first sentence of `perComponentCssSection` naming the extra sheets (AC6).

## Relies on
- T-0210 — `stylesheetFor`, the generated `charts.generated.css` / `marketing.generated.css`, the
  `./charts.css` and `./marketing.css` exports, and `packages/styles/src/stylesheets.test.ts`.
- T-0211 — docs and MCP already tell apps to import the extra sheets (`formatComponent`'s
  `stylesLine`, `chartsSection`'s `app/globals.css` block, the marketing sentence at the end of
  `perComponentCssSection`), so this removal is documented when it ships.
- T-0201 — the committed baselines under `tools/visual/__screenshots__/` and `make test-visual`
  (from T-0200), which prove AC4.

## Contract
Breaking change (invariant "Semver through conventional commits"): the meaning of the published
`styles.css` and `styles.unlayered.css` changes. Commit as
`feat!: ship chart and marketing styles in their own stylesheets` with a footer
`BREAKING CHANGE: styles.css no longer contains chart or marketing component rules; import @jplimack/styles/charts.css or @jplimack/styles/marketing.css (or their .unlayered.css twins) where you render them.`

## Measurement
- Budget: `styles.css` and `styles.unlayered.css` ≤ 32,000 bytes gzipped against the 40,000 budget
  (≥ 20% headroom). Measured on 2026-11-29 by bundling the reduced entry with the build's own
  lightningcss settings: 30,712 bytes. If the fresh figure exceeds 32,000, stop and report it rather
  than moving more components.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
None new.

## Readiness
Awaits D-010, which is answered A (2026-11-29): as written. Under B replaced by one XS task raising the budget to 46,000. Under
C re-scoped to charts only, plus a budget raise.

## Build notes
1. Read `tools/entries.ts` as T-0210 left it, `apps/gallery/src/main.tsx` and
   `apps/gallery/vite.config.ts` (the `styles.css` alias is the pattern).
2. Write the AC1 test; `make test FILTER=stylesheets` fails.
3. `tools/entries.ts`: build `styles.generated.css` from the slugs whose `stylesheetFor(meta)` is
   `"styles"`. Replace the comment
   `// Every component's CSS ships in the main stylesheet: it has no dependencies to make optional.`
   with
   `// Chart-entry and marketing components ship in charts.css and marketing.css (D-010), so apps that render neither do not download their rules.`
4. Gallery: in `vite.config.ts` add aliases `^@jplimack\/styles\/charts\.css$` →
   `packages/styles/src/charts.generated.css` and `^@jplimack\/styles\/marketing\.css$` →
   `packages/styles/src/marketing.generated.css`, before the `^@jplimack\/styles$` entry; in `main.tsx`
   import `"@jplimack/styles/charts.css"` and `"@jplimack/styles/marketing.css"` right after
   `"@jplimack/styles/styles.css"`.
5. `packages/mcp/src/guide.ts` `perComponentCssSection`: in its first prose block replace
   "`styles.css` contains every component." with
   "`styles.css` contains every component except charts and marketing sections, which ship in `charts.css` and `marketing.css`."
   (the rest of that block unchanged). Add the AC6 test to `guide.test.ts` (import
   `perComponentCssSection` from `./guide.ts`).
6. AGENTS.md Constraints, size budgets line: append "; `charts.css` and `marketing.css` carry chart
   and marketing component styles (D-010)".
7. Browser check, `make gallery`, in light and in dark (top-bar theme toggle): open
   http://localhost:5173/#/components/hero, `#/components/pricing-table`, `#/components/area-chart`,
   `#/components/candlestick-chart` and `#/components/button`, and look at the Examples section of
   each. Hero and pricing-table show their bordered, padded layouts in the gallery font; area-chart
   and candlestick-chart show plotted series in the chart palette inside sized frames; button looks
   as before. In dark every one of them sits on the warm near-black with light text. An unstyled block
   (default serif font, no spacing, collapsed chart height) means step 4 is wrong. Record what you saw
   per page and scheme.
8. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check` (AC2), `make test-consumers`
   (unsandboxed), `make gallery-build`, `make test-visual` (AC4, unsandboxed: Docker), `make lint`
   (unsandboxed).
9. Pitfalls: `make generate-check` fails until the regenerated `styles.generated.css` is committed.
   Do not edit `*.generated.*` by hand.
