---
id: T-0211
title: Tell agents and readers which stylesheet each component needs
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: ""
implements: []
depends_on: [T-0210, T-0302, T-0303]
awaits: []
lanes: []
touches: [packages/styles/src/internal/define.ts, tools/stylesheets.test.ts, tools/manifest.ts, packages/styles/manifest.generated.json, packages/mcp/src/format.ts, packages/mcp/src/server.test.ts, packages/mcp/src/guide.ts, packages/mcp/src/guide.test.ts]
reuses: [T-0210]
profile: ""
relates_to: []
derived_from: "E-002 via D-010 option A: apps must learn to import charts.css and marketing.css"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0210, T-0302, T-0303]
---

## Outcome
An agent calling `styles_get_component` for a chart or marketing component, or a developer reading the Charts section of the docs, is told to import that component's extra stylesheet.

## Out of scope
- Removing the components from `styles.css`: T-0212.
- The gallery's own imports: T-0212.
- `styles_validate_usage` checking stylesheet imports in app code: not a validation rule today; not
  added.
- A separate guide section for marketing components: one sentence in the per-component-CSS section
  and the MCP line cover it.

## Acceptance criteria
- AC1. Given `make generate`, when `manifest.generated.json` is read, then every component has a
  `stylesheet` field equal to `@jplimack/styles/<stylesheetFor(meta)>.css`: `area-chart` and
  `candlestick-chart` have `@jplimack/styles/charts.css`, `hero` has `@jplimack/styles/marketing.css`,
  `button` has `@jplimack/styles/styles.css`.
- AC2. Given `styles_get_component` for `area-chart`, when it answers, then the text contains
  ``import `@jplimack/styles/styles.css` and `@jplimack/styles/charts.css` once in the app`` and
  ``on Tailwind 3 use `styles.unlayered.css` and `charts.unlayered.css` ``.
- AC3. Given `styles_get_component` for `button`, when it answers, then the text contains
  ``import `@jplimack/styles/styles.css` once in the app`` and does not contain `charts.css` or
  `marketing.css`. Positive control: AC2's call, same assertion helper, finds `charts.css`.
- AC4. Given `chartsSection` in `packages/mcp/src/guide.ts`, when rendered, then it contains a `css`
  code block with filename `app/globals.css` whose code is
  `@import "@jplimack/styles/styles.css";\n@import "@jplimack/styles/charts.css";`, and prose naming
  `charts.unlayered.css` for Tailwind 3.
- AC5. Given `perComponentCssSection`, when its blocks are read, then its last block is prose whose
  text is exactly the sentence in Build notes 5 (naming `Hero`, `PricingTable`, `FeatureGrid` and
  `@jplimack/styles/marketing.css`).

## Cases not decided here
None: every component has exactly one sheet (T-0210's `stylesheetFor`), and the two MCP phrasings
(main sheet only, main plus extra) are AC2 and AC3; the marketing phrasing is the same template as
AC2 with `marketing` substituted, asserted for `hero` in the same test as AC2.

## Tests to write first
- AC1 — `records the stylesheet each component needs` — `tools/stylesheets.test.ts` (created by
  T-0210; reuse its module-level `MANIFEST`), vitest project `tools`, a top-level `it` after the
  existing `describe("generated stylesheets", …)` block —
  `const bySlug = new Map(MANIFEST.components.map((c) => [c.slug, c.stylesheet]));` then
  `expect(bySlug.get("area-chart")).toBe("@jplimack/styles/charts.css")`, the same for
  `candlestick-chart`, `.toBe("@jplimack/styles/marketing.css")` for `hero`,
  `.toBe("@jplimack/styles/styles.css")` for `button`, and
  `for (const c of MANIFEST.components) expect(c.stylesheet).toBe(\`@jplimack/styles/${stylesheetFor(c)}.css\`)`
  — fails because the manifest entries have no `stylesheet` (`undefined`), and before step 3 the
  test does not typecheck.
- AC2 — `names the extra stylesheet for chart and marketing components` —
  `packages/mcp/src/server.test.ts`, project `mcp`, existing `call` helper —
  `const { text } = await call("styles_get_component", { name: "area-chart" });` (the helper returns
  `{ text, isError }`; for the `hero` call use `const hero = await call(…)` and `hero.text`):
  `expect(text).toContain("import \`@jplimack/styles/styles.css\` and \`@jplimack/styles/charts.css\` once in the app")`
  and `toContain("on Tailwind 3 use \`styles.unlayered.css\` and \`charts.unlayered.css\`")`; then
  for `{ name: "hero" }` the same two assertions with `marketing` in place of `charts` — fails because
  today's line always reads ``import `@jplimack/styles/styles.css` once in the app``.
- AC3 — `names only the main stylesheet for other components` — same file —
  `const { text } = await call("styles_get_component", { name: "button" });`:
  `expect(text).toContain("import \`@jplimack/styles/styles.css\` once in the app")`,
  `expect(text).not.toContain("charts.css")` and `expect(text).not.toContain("marketing.css")`;
  positive control is AC2's test, whose `area-chart` call finds `charts.css` with the same `text` —
  a regression guard for the `button` branch (today's line already passes it); it fails only if
  `stylesLine` names an extra sheet for a `styles` component.
- AC4 — `charts section shows the stylesheet imports` — `packages/mcp/src/guide.test.ts`, project
  `mcp` — `expect(chartsSection.blocks).toContainEqual({ kind: "code", language: "css", filename: "app/globals.css", code: '@import "@jplimack/styles/styles.css";\n@import "@jplimack/styles/charts.css";' })`
  and `expect(chartsSection.blocks.some((block) => block.kind === "prose" && block.text.includes("charts.unlayered.css"))).toBe(true)`
  — fails because `chartsSection` has no `css` block today.
- AC5 — `per-component section names the marketing sheet` — same file —
  `expect(perComponentCssSection.blocks.at(-1)).toEqual({ kind: "prose", text: MARKETING_SENTENCE })`
  where the test declares `MARKETING_SENTENCE` as the exact Build notes 5 sentence — fails because
  the section's last block today is the prose starting "This skips the base styles".

## Provides
- `ComponentDoc.stylesheet: string` in `packages/styles/src/internal/define.ts` (JSDoc: "Specifier of
  the published stylesheet that carries this component, besides `styles.css` when different.") and
  the generated value (AC1).
- MCP component reference line, `formatComponent` in `packages/mcp/src/format.ts` (AC2, AC3).
- Guide text in `chartsSection` and `perComponentCssSection` (AC4, AC5), rendered by the gallery's
  getting-started and project pages without further change.

## Relies on
- T-0210 — `stylesheetFor(meta: Pick<ComponentMeta, "entry" | "category">): Stylesheet` in
  `packages/styles/src/internal/define.ts`, the `charts.css`/`marketing.css` exports and their
  unlayered twins, and `tools/stylesheets.test.ts` (its `MANIFEST` constant, typed `Manifest`).
- T-0302 — ordering only: it added `export const mcpHttpSection: GuideSection` to
  `packages/mcp/src/guide.ts` and its tests to `guide.test.ts` (with the import
  `import { DEFAULT_HTTP_PORT, LOOPBACK_HOST, MCP_HTTP_PATH } from "./http-constants.ts";` at the top
  of `guide.ts`), the same files this task edits; this task starts from its version of both, and
  `format.ts` importing `guide.ts` creates no cycle because `http-constants.ts` imports nothing.
- T-0303 — ordering only: `type RecipeDoc` and `type RecipeMeta` in `define.ts`, which made the
  `tools/manifest.ts` import from `define.ts` end with `type RecipeMeta,` and the first import line of
  `packages/mcp/src/format.ts` read
  `import type { BrandData, ComponentDoc, PartDoc, RecipeDoc, TokenRecord } from "@jplimack/styles";`;
  Build notes 3 and 4 anchor on both.

## Contract
Additive: new manifest field `stylesheet` (public via `@jplimack/styles/manifest.json` and the
`ComponentDoc` type). No removal. Commit as `feat: name the stylesheet each component needs`.

## Measurement
- Size: the manifest grows by one short string per component (about 6 kB raw); not budgeted.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/manifest.generated.json` (regenerated by `make generate`); the MCP tests already load it.

## Readiness
All Definition of Ready items hold.

## Readiness notes
D-010 is answered A (2026-11-29), so the task is as written (under B it would be cancelled; under C
only the charts parts would stay). Pre-flight 2026-11-29 against the tree after wave 2 (6206121):
T-0210 put its manifest test in `tools/stylesheets.test.ts` (project `tools`), not under
`packages/styles/src`, so this task now names that file. `stylesheetFor` and `STYLESHEETS` exist in
`define.ts`; `formatComponent`'s `Styles:` line, `PACKAGE_NAME` in `guide.ts:29` (no imports in
`guide.ts`), `chartsSection` and `perComponentCssSection` are as described. In a copy of the tree,
steps 2–5 applied verbatim typecheck (`tools`, `packages/styles`, `packages/mcp`, `apps/gallery`
tsconfigs) and `vitest run --project mcp --project tools stylesheets guide server` passes 57/57 after
regenerating the manifest; `llms.generated.txt` is unchanged by the new field.
Pre-flighted again 2026-11-29 against main after wave 4 (7cf2774) on a scratch copy: `guide.ts` now
imports `./http-constants.ts` (T-0302), and the `define.ts` import in `tools/manifest.ts` ends with
`type RecipeMeta,` (T-0303), so Build notes 3 and 4 were re-anchored and Relies on gained T-0302 and
T-0303. The tests failed first as stated (AC1 on `undefined`; AC2, AC4 and AC5 fail; AC3 passes, being
a regression guard). After steps 3–5 verbatim: `make generate` changed only the new `stylesheet` field
in the manifest, `llms.generated.txt` is unchanged, `make typecheck` passes and `make test` passes
(124 files, with T-0360 and T-0438 applied too). `make lint` reported formatting only, fixed by
`make fmt`.

## Build notes
1. Read `tools/manifest.ts` (the `components.push({...})` block), `packages/mcp/src/format.ts`
   (`formatComponent`, the `Styles:` line), `packages/mcp/src/guide.ts` (`chartsSection`,
   `perComponentCssSection`, helpers `prose`/`code`), `guide.test.ts` and `server.test.ts`.
2. Write the tests (in `guide.test.ts` add `chartsSection` and `perComponentCssSection` to the
   `./guide.ts` import, sorted: `chartsSection` first, `perComponentCssSection` after
   `nextLayoutSection`; in `tools/stylesheets.test.ts` change the line
   `import type { Manifest } from "../packages/styles/src/internal/define.ts";` to
   `import { type Manifest, stylesheetFor } from "../packages/styles/src/internal/define.ts";`; put
   the AC2 and AC3 tests in a new `describe("stylesheet line", …)` at the end of `server.test.ts`, and
   the AC4 and AC5 tests with `MARKETING_SENTENCE` in a new `describe("stylesheet guidance", …)` at the
   end of `guide.test.ts`). `make test FILTER=stylesheets`, `make test FILTER=server` and
   `make test FILTER=guide` fail.
3. `define.ts`: add `stylesheet: string` (with the JSDoc in Provides) to `ComponentDoc` directly after
   `css: string;`. `tools/manifest.ts`: add `stylesheetFor,` as the last name of the existing
   `../packages/styles/src/internal/define.ts` import (after `type RecipeMeta,`), and in
   `components.push({...})` add ``stylesheet: `${PACKAGE_NAME}/${stylesheetFor(meta)}.css`,`` directly
   after the `css:` line. Run `make generate`.
4. `format.ts`: add below the existing first import line:
   ```ts
   import { PACKAGE_NAME } from "./guide.ts";

   const MAIN_STYLESHEET = `${PACKAGE_NAME}/styles.css`;

   /** The "Styles:" line: the main sheet, plus the extra sheet a chart or marketing component needs. */
   function stylesLine(component: ComponentDoc): string {
     const alone = `or \`${component.css}\` for this component alone.`;
     if (component.stylesheet === MAIN_STYLESHEET) {
       return `Styles: import \`${MAIN_STYLESHEET}\` once in the app, ${alone}`;
     }
     const name = component.stylesheet.slice(`${PACKAGE_NAME}/`.length, -".css".length);
     return `Styles: import \`${MAIN_STYLESHEET}\` and \`${component.stylesheet}\` once in the app (on Tailwind 3 use \`styles.unlayered.css\` and \`${name}.unlayered.css\`), ${alone}`;
   }
   ```
   and in `formatComponent` replace the array entry that starts ``  `Styles: import `` (one line,
   between the `component.import` entry and `"## Props"`) with `stylesLine(component),`. `guide.ts` imports only `./http-constants.ts`, which imports
   nothing, so there is no import cycle.
5. `guide.ts` `chartsSection`: directly after the existing `sh` code block (the one whose source is
   `pnpm add recharts react-is` and `pnpm add lightweight-charts`) and before the prose starting
   "The supported ranges", insert these two blocks:
   ```ts
       prose(
         "Chart styles ship in their own sheet. Import it after the main stylesheet; on Tailwind 3 import `charts.unlayered.css` after `styles.unlayered.css`.",
       ),
       code(
         "css",
         `@import "@jplimack/styles/styles.css";
   @import "@jplimack/styles/charts.css";`,
         "app/globals.css",
       ),
   ```
   (the second `@import` line starts at column 0 inside the template literal, as in the file's other
   code blocks). `perComponentCssSection`: append, as the last block (after the prose starting "This skips
   the base styles"):
   ```ts
       prose(
         "Marketing sections (`Hero`, `PricingTable`, `FeatureGrid` and the rest of that category) ship in `@jplimack/styles/marketing.css`: import it alongside `styles.css`, or use their per-component sheets.",
       ),
   ```
   The sentence is true once T-0212 lands and harmless until then (the rules are identical and in
   the same layer). T-0212, not this task, rewrites the section's first sentence ("`styles.css`
   contains every component."), which only becomes false there.
6. Gates: `make generate`, `make typecheck`, `make test`, `make mcp-inspect`, `make gallery-build`,
   `make fmt` then `make lint` (both unsandboxed; `make fmt` re-wraps the new test lines, which Biome
   otherwise reports as formatting).
   Parallel builds: T-0360 also edits `components.push({...})` in `tools/manifest.ts` (after the
   `examples:` line) and `ComponentDoc` in `define.ts` (after `examples: ExampleDoc[];`), and
   T-0306–T-0309 add recipes; all of them regenerate `packages/styles/manifest.generated.json`. Insert
   only where these notes say; when merging, resolve any conflict in `manifest.generated.json` by
   running `make generate`, never by hand.
7. Browser check: `make gallery`, then in light and in dark (the top bar's scheme toggle):
   http://localhost:5173/#/docs/getting-started, section "Charts": below the `pnpm add recharts react-is` block
   there is a new prose paragraph and a code block labelled `app/globals.css` with the two `@import`
   lines, styled like the page's other code blocks (same background and label in each scheme);
   http://localhost:5173/#/docs/project, section "Per-component CSS": the last paragraph is the
   marketing sentence, with `Hero`, `PricingTable`, `FeatureGrid` and the specifier as inline code
   readable in both schemes. Record what you saw for each of the four views.
8. Pitfalls: `guide.test.ts` checks stylesheet snippets against `fixtures/` only for
   `stylesheetSections`; the charts snippet has no fixture, so do not add it to that drift check.

## Evidence
- Built by a Sonnet builder from this specification, commit 6a3ea6e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2470 passed. `make test-react18`: 2470 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 909,463 / 920,000 JS. `make mcp-inspect`: stdio and http. `make test-consumers`: 3 built. `make test-e2e`: 11 passed.
