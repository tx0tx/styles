---
id: T-0212
title: Leave chart and marketing rules out of styles.css
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: T-0037
implements: []
depends_on: [T-0210, T-0211, T-0351]
awaits: []
lanes: []
touches: [tools/entries.ts, packages/styles/src/styles.generated.css, tools/stylesheets.test.ts, tools/css-build.ts, tools/llms.ts, packages/styles/llms.generated.txt, packages/styles/src/llms.test.ts, apps/gallery/src/main.tsx, apps/gallery/vite.config.ts, packages/mcp/src/guide.ts, packages/mcp/src/guide.test.ts, AGENTS.md]
reuses: [T-0210]
profile: ""
relates_to: []
derived_from: "T-0037: the bundled stylesheet has at least 20% headroom under its gzip budget"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0210, T-0211]
---

## Outcome
The bundled stylesheet has at least 20% headroom under its 40 kB gzip budget, so components can keep being added.

## Out of scope
- Building and exporting the extra sheets: T-0210 (done). Per-component stylesheet names in the
  manifest and MCP answers: T-0211 (done). This task only rewrites the sentences the removal makes
  false (AC6, AC6) and one source comment.
- Visual regression: cancelled by the owner (T-0200, T-0201, T-0202); the gallery check here is
  AC4's selector count in the built CSS, not screenshots. No browser check is run.
- Lowering the 40,000-byte budget to lock the headroom in: the budget stays; headroom is the target
  at completion.
- Minifier tuning (merging `forced-colors` media blocks and similar): not needed once the split lands.

## Acceptance criteria
- AC1. Given `make generate`, when `packages/styles/src/styles.generated.css` is read, then its
  component import lines are exactly those of the components whose `stylesheetFor(c)` is `"styles"`,
  sorted by slug, and it still imports the tokens and base sheets.
- AC2. Given `make pack-check`, when it runs, then the printed sizes of
  `packages/styles/dist/styles.css` and `packages/styles/dist/styles.unlayered.css` are each at most
  32,000 bytes gzipped (measured 31,903 and 31,851 on the pre-flight copy) and the run exits 0.
- AC3. Given the built `packages/styles/dist/styles.css`, when it is searched, then it contains no
  `.jp-hero{` and no `jp-candlestick-chart__host`. Positive control: the same searches find
  `.jp-hero{` in `dist/marketing.css` and `jp-candlestick-chart__host` in `dist/charts.css`.
- AC4. Given `make gallery-build`, when the built `apps/gallery/dist/assets/index-*.css` is
  searched, then it contains `.jp-hero{` once and `jp-candlestick-chart__host` once, because the
  gallery imports `charts.css` and `marketing.css`. Positive control: with the two imports removed
  from `apps/gallery/src/main.tsx`, the same searches count 0 (checked on the pre-flight copy).
- AC5. Given `make test-consumers`, when the three fixture apps build with their current source (they
  render no chart or marketing component: `git grep -nE "Hero|PricingTable|Chart|FeatureGrid" -- fixtures`
  prints nothing), then every fixture build exits 0.
- AC6. Given `perComponentCssSection` in `packages/mcp/src/guide.ts` and the output of
  `make generate`, when the section's first block and the third line of
  `packages/styles/llms.generated.txt` are read, then the block is prose starting with the sentence
  in Build notes 6, and the line is the sentence in Build notes 7 (it names `charts.css` and
  `marketing.css`).

## Cases not decided here
None: every component's sheet is decided by T-0210's `stylesheetFor`; AC1 compares the whole list
in both directions.

## Tests to write first
- AC1 — `main sheet leaves out chart and marketing components` — `tools/stylesheets.test.ts`
  (vitest project `tools`; reuse the file's `MANIFEST`, `importLine` and `readSheet`) — asserts
  `expect(lines.filter((line) => line.includes("./components/"))).toEqual(MANIFEST.components.filter((c) => stylesheetFor(c) === "styles").map((c) => c.slug).sort().map(importLine))`
  and that `lines` contains `@import "./tokens/tokens.generated.css" layer(jp.tokens);` and
  `@import "./base/base.css" layer(jp.base);` — fails before because `styles.generated.css` imports
  all 148 components (124 after), including `hero` and `candlestick-chart`.
- AC2 — `make pack-check` output, recorded in the report: the two lines
  `ok   packages/styles/dist/styles.css: <n> / 40000 bytes gzipped` and
  `ok   packages/styles/dist/styles.unlayered.css: <n> / 40000 bytes gzipped` with each `<n>` at most
  `32000` — fails before because `<n>` is 37,626 and 37,577 (measured on main at aeed1db).
- AC3 — `grep -c '\.jp-hero{' packages/styles/dist/styles.css` and
  `grep -c 'jp-candlestick-chart__host' packages/styles/dist/styles.css` each print `0`;
  `grep -c '\.jp-hero{' packages/styles/dist/marketing.css` and
  `grep -c 'jp-candlestick-chart__host' packages/styles/dist/charts.css` each print `1` — fails
  before because `styles.css` contains both selectors.
- AC4 — after `make gallery-build`, `grep -o '\.jp-hero{' apps/gallery/dist/assets/index-*.css | wc -l`
  and `grep -o 'jp-candlestick-chart__host' apps/gallery/dist/assets/index-*.css | wc -l` each print
  `1` — a regression guard: it passes before (the rules come from `styles.css`) and fails after
  step 3 until step 5 adds the imports.
- AC5 — `make test-consumers` (unsandboxed) exits 0 — a regression guard: it holds before and fails
  only if the split removes a rule a fixture renders.
- AC6 — `first per-component sentence names the extra sheets` — `packages/mcp/src/guide.test.ts`,
  project `mcp`, first `it` inside the `describe("stylesheet guidance"` block — asserts
  `expect(first?.kind === "prose" && first.text.startsWith(PER_COMPONENT_FIRST_SENTENCE)).toBe(true)`
  — fails before because the text starts with "`styles.css` contains every component. To ship".
- AC6 — `llms.txt names the chart and marketing stylesheets` — `packages/styles/src/llms.test.ts`,
  project `styles`, asserts `expect(lines[2]).toBe(<Build notes 7 sentence>)` — fails before because
  that line says `load "@jplimack/styles/styles.css" once, and use`.

## Provides
- `styles.css` and `styles.unlayered.css` without chart-entry and marketing component rules (AC1, AC3).
- Gallery imports of `@jplimack/styles/charts.css` and `@jplimack/styles/marketing.css`, aliased in
  `apps/gallery/vite.config.ts` to `packages/styles/src/charts.generated.css` and
  `marketing.generated.css` (AC4).
- The first sentence of `perComponentCssSection` naming the extra sheets (AC6), and the llms.txt
  intro naming them (AC6).

## Relies on
- T-0210 — `stylesheetFor(meta: Pick<ComponentMeta, "entry" | "category">): Stylesheet` in
  `packages/styles/src/internal/define.ts`, the `bySheet` map in `tools/entries.ts`, the generated
  `charts.generated.css` / `marketing.generated.css`, the `./charts.css` and `./marketing.css`
  exports, and `tools/stylesheets.test.ts`.
- T-0211 — the manifest's per-component `stylesheet` field and `formatComponent`'s stylesheet line,
  so MCP answers already name the extra sheet when this removal ships.
- T-0351 — `apps/gallery/src/main.tsx` as T-0351 leaves it (`setFavicon` moved to
  `apps/gallery/src/favicon.ts`, loaded by `void import("./favicon.ts")`); this task edits the same
  file, so it runs after T-0351 to avoid a merge conflict.

## Contract
Breaking change (invariant "Semver through conventional commits"): the meaning of the published
`styles.css` and `styles.unlayered.css` changes; consumers rendering charts or marketing sections
must add an import. Commit subject `feat!: ship chart and marketing styles in their own stylesheets`
with this footer (lines kept under 100 characters for commitlint):

```text
BREAKING CHANGE: styles.css and styles.unlayered.css no longer contain chart or marketing
component rules. Import @jplimack/styles/charts.css or @jplimack/styles/marketing.css
(or their .unlayered.css twins) where you render them.
```

## Measurement
- Budget: `styles.css` and `styles.unlayered.css` ≤ 32,000 bytes gzipped against the 40,000 budget
  (≥ 20% headroom). Before: 37,626 / 37,577 (`make pack-check` on main, aeed1db). After, on the
  pre-flight copy with these build notes applied: 31,903 / 31,851. The margin is under 100 bytes:
  when the fresh `make pack-check` figure exceeds 32,000, stop and report both figures rather than
  moving more components.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
None new.

## Readiness
All Definition of Ready items hold.

## Readiness notes
D-010 is answered A (2026-11-29): split as written. Pre-flighted 2026-11-29 on a scratch copy of
main at aeed1db with T-0351 applied first: steps 2–8 applied verbatim; `make generate`, `make test`
(all files pass), `make pack-check` (31,903 / 31,851), the AC3 and AC4 greps and AC4's control as
stated. Not run there: `make test-consumers` and `make lint` (they need an unsandboxed run).
Changes from the earlier draft: the AC1 test lives in `tools/stylesheets.test.ts`, not
`packages/styles/src`; the entries comment to replace is the current one; the visual-regression
criterion and the browser check were removed (T-0200, T-0201 and T-0202 cancelled; browser checks
stopped) in favour of AC4's built-CSS count; AC6 and the `css-build.ts` comment were added because
both still said `styles.css` holds every component; the dependency on T-0351 serialises the shared
`main.tsx` edit. Executor: sonnet.

## Build notes
1. Read `tools/entries.ts`, `tools/stylesheets.test.ts`, `apps/gallery/src/main.tsx`,
   `apps/gallery/vite.config.ts` (the `styles.css` alias is the pattern), `tools/llms.ts` lines
   60–70 and `packages/mcp/src/guide.ts` `perComponentCssSection`.
2. In `tools/stylesheets.test.ts`, add as the first `it` inside `describe("generated stylesheets", () => {`:
   ```ts
   it("main sheet leaves out chart and marketing components", () => {
     const lines = readSheet("styles.generated.css");
     expect(lines.filter((line) => line.includes("./components/"))).toEqual(
       MANIFEST.components
         .filter((c) => stylesheetFor(c) === "styles")
         .map((c) => c.slug)
         .sort()
         .map(importLine),
     );
     expect(lines).toContain('@import "./tokens/tokens.generated.css" layer(jp.tokens);');
     expect(lines).toContain('@import "./base/base.css" layer(jp.base);');
   });
   ```
   Run `make test FILTER=stylesheets`: this test fails (148 imports instead of 124).
3. `tools/entries.ts`: replace the comment line
   `// styles.css carries every component; charts.css and marketing.css carry their own for apps that skip them.`
   with
   `// Chart-entry and marketing components ship in charts.css and marketing.css (D-010), so apps that render neither do not download their rules.`
   and in the `css` template literal below it replace `${slugs.map((slug) =>` with
   `${(bySheet.get("styles") ?? []).map((slug) =>` (the rest of that line unchanged). Run
   `make generate`, then `make test FILTER=stylesheets` passes.
4. `tools/css-build.ts` header comment: replace
   ` *   styles.css             everything, in cascade layers` with
   ` *   styles.css             every component except chart-entry and marketing ones, in cascade layers`.
5. Gallery. In `apps/gallery/vite.config.ts`, insert these two entries in `alias` immediately before
   the entry whose `find` is `/^@jplimack\/styles\/styles\.css$/`:
   ```ts
   {
     find: /^@jplimack\/styles\/charts\.css$/,
     replacement: join(stylesSrc, "charts.generated.css"),
   },
   {
     find: /^@jplimack\/styles\/marketing\.css$/,
     replacement: join(stylesSrc, "marketing.generated.css"),
   },
   ```
   In `apps/gallery/src/main.tsx`, directly after the line `import "@jplimack/styles/styles.css";`
   add `import "@jplimack/styles/charts.css";` and then `import "@jplimack/styles/marketing.css";`.
6. `packages/mcp/src/guide.ts` `perComponentCssSection`, first `prose(` call: replace
   "`styles.css` contains every component." with
   "`styles.css` contains every component except charts and marketing sections, which ship in `charts.css` and `marketing.css`."
   (the rest of that string unchanged). In `packages/mcp/src/guide.test.ts`, add above
   `const MARKETING_SENTENCE =`:
   ```ts
   const PER_COMPONENT_FIRST_SENTENCE =
     "`styles.css` contains every component except charts and marketing sections, which ship in `charts.css` and `marketing.css`.";
   ```
   and as the first `it` inside `describe("stylesheet guidance", () => {`:
   ```ts
   it("first per-component sentence names the extra sheets", () => {
     const first = perComponentCssSection.blocks[0];
     expect(first?.kind === "prose" && first.text.startsWith(PER_COMPONENT_FIRST_SENTENCE)).toBe(
       true,
     );
   });
   ```
   (that is Biome's formatting of it; `perComponentCssSection` is already imported in that file.)
7. `tools/llms.ts`: in the `document` array's second string, replace
   `load "@jplimack/styles/styles.css" once, and use` with
   `load "@jplimack/styles/styles.css" once (plus "@jplimack/styles/charts.css" for charts and "@jplimack/styles/marketing.css" for marketing sections), and use`.
   The whole line then reads:
   `> Themeable React components and design tokens. Import components from "@jplimack/styles", load "@jplimack/styles/styles.css" once (plus "@jplimack/styles/charts.css" for charts and "@jplimack/styles/marketing.css" for marketing sections), and use var(--jp-*) tokens for every colour, space, radius and font. Never hard-code a colour.`
   In `packages/styles/src/llms.test.ts`, add inside `describe("llms.txt", () => {`, after the first `it`:
   ```ts
   it("llms.txt names the chart and marketing stylesheets", () => {
     expect(lines[2]).toBe(
       '> Themeable React components and design tokens. Import components from "@jplimack/styles", load "@jplimack/styles/styles.css" once (plus "@jplimack/styles/charts.css" for charts and "@jplimack/styles/marketing.css" for marketing sections), and use var(--jp-*) tokens for every colour, space, radius and font. Never hard-code a colour.',
     );
   });
   ```
   Run `make generate` (it rewrites `llms.generated.txt`), then `make test FILTER=llms` passes.
8. AGENTS.md, Constraints: on the line starting `- Size budgets (gzip):`, replace
   `` `tokens.css` 6 kB; per-entry JS `` with
   `` `tokens.css` 6 kB (`charts.css` and `marketing.css` carry chart and marketing component styles, D-010); per-entry JS ``.
9. Gates, in order: `make generate`, `make typecheck`, `make test`, `make pack-check` (AC2; record
   the two lines), the AC3 greps, `make gallery-build` and the AC4 greps, `make test-consumers`
   (unsandboxed, AC5), `make lint` (unsandboxed). Record each command and result in `## Evidence`.
10. Commit with the message in Contract. Pitfalls: never edit `*.generated.*` by hand; commit the
    regenerated `styles.generated.css` and `llms.generated.txt`, or `make generate-check` fails.

## Evidence
- Built by a Sonnet builder from this specification, commit ab74fe7 (breaking), 2026-11-30.
- `make pack-check`: styles.css 31,903 and styles.unlayered.css 31,851 bytes gzipped (was 37,626 and 37,577). `make test-consumers`: 3 built. `make gallery-budget`: within budget.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2504 passed. `make test-react18`: 2504 passed. `make examples-check`: 541 snippets, 0 errors. `make generate-check`: pass.
