---
id: T-0211
title: Tell agents and readers which stylesheet each component needs
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: T-0037
implements: []
depends_on: [T-0210]
awaits: [D-010]
lanes: []
touches: [packages/styles/src/internal/define.ts, packages/styles/src/stylesheets.test.ts, tools/manifest.ts, packages/styles/manifest.generated.json, packages/mcp/src/format.ts, packages/mcp/src/server.test.ts, packages/mcp/src/guide.ts, packages/mcp/src/guide.test.ts]
reuses: [T-0210]
profile: ""
relates_to: []
derived_from: "T-0037 via D-010 option A: apps must learn to import charts.css and marketing.css"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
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
- AC1 — `records the stylesheet each component needs` — `packages/styles/src/stylesheets.test.ts`
  (created by T-0210; reuse its `MANIFEST`), project `styles` —
  `const bySlug = new Map(MANIFEST.components.map((c) => [c.slug, c.stylesheet]));` then
  `expect(bySlug.get("area-chart")).toBe("@jplimack/styles/charts.css")`, the same for
  `candlestick-chart`, `.toBe("@jplimack/styles/marketing.css")` for `hero`,
  `.toBe("@jplimack/styles/styles.css")` for `button`, and
  `for (const c of MANIFEST.components) expect(c.stylesheet).toBe(\`@jplimack/styles/${stylesheetFor(c)}.css\`)`
  — fails because the manifest entries have no `stylesheet` (`undefined`), and before step 3 the
  test does not typecheck.
- AC2 — `names the extra stylesheet for chart and marketing components` —
  `packages/mcp/src/server.test.ts`, project `mcp`, existing `call` helper —
  `call("styles_get_component", { name: "area-chart" })`: `expect(text).toContain("import \`@jplimack/styles/styles.css\` and \`@jplimack/styles/charts.css\` once in the app")`
  and `toContain("on Tailwind 3 use \`styles.unlayered.css\` and \`charts.unlayered.css\`")`; then
  for `{ name: "hero" }` the same two assertions with `marketing` in place of `charts` — fails because
  today's line always reads ``import `@jplimack/styles/styles.css` once in the app``.
- AC3 — `names only the main stylesheet for other components` — same file —
  `call("styles_get_component", { name: "button" })`:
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
  unlayered twins, and `packages/styles/src/stylesheets.test.ts`.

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
Awaits D-010, which is answered A (2026-11-29): as written. Under B cancelled. Under C keep only the charts parts: drop AC5 and
the `hero` assertion.

## Build notes
1. Read `tools/manifest.ts` (the `components.push({...})` block), `packages/mcp/src/format.ts`
   (`formatComponent`, the `Styles:` line), `packages/mcp/src/guide.ts` (`chartsSection`,
   `perComponentCssSection`, helpers `prose`/`code`), `guide.test.ts` and `server.test.ts`.
2. Write the tests (in `guide.test.ts` add `chartsSection` and `perComponentCssSection` to the
   `./guide.ts` import; in `stylesheets.test.ts` import `stylesheetFor` from `./internal/define.ts`); `make test FILTER=stylesheets`, `make test FILTER=server` and
   `make test FILTER=guide` fail.
3. `define.ts`: add `stylesheet: string` to `ComponentDoc` after `css`. `tools/manifest.ts`: set
   `stylesheet: \`${PACKAGE_NAME}/${stylesheetFor(meta)}.css\``.
4. `format.ts`: replace the `Styles:` line with a helper `stylesLine(component: ComponentDoc): string`:
   main sheet → ``Styles: import `@jplimack/styles/styles.css` once in the app, or `<css>` for this component alone.``;
   otherwise ``Styles: import `@jplimack/styles/styles.css` and `<stylesheet>` once in the app (on Tailwind 3 use `styles.unlayered.css` and `<name>.unlayered.css`), or `<css>` for this component alone.``
   where `<name>` is `component.stylesheet.slice(\`${PACKAGE_NAME}/\`.length, -".css".length)`
   (`charts` or `marketing`). The main sheet is
   `` const MAIN_STYLESHEET = `${PACKAGE_NAME}/styles.css`; `` with `PACKAGE_NAME` imported from
   `./guide.ts` (it is exported there as `"@jplimack/styles"`).
5. `guide.ts` `chartsSection`: after the install code block add prose "Chart styles ship in their own
   sheet. Import it after the main stylesheet; on Tailwind 3 import `charts.unlayered.css` after
   `styles.unlayered.css`." and the AC4 code block. `perComponentCssSection`: append, as the last block,
   `prose("Marketing sections (\`Hero\`, \`PricingTable\`, \`FeatureGrid\` and the rest of that category) ship in \`@jplimack/styles/marketing.css\`: import it alongside \`styles.css\`, or use their per-component sheets.")`.
   The sentence is true once T-0212 lands and harmless until then (the rules are identical and in
   the same layer). T-0212, not this task, rewrites the section's first sentence ("`styles.css`
   contains every component."), which only becomes false there.
6. Gates: `make generate`, `make typecheck`, `make test`, `make mcp-inspect`, `make gallery-build`,
   `make lint` (unsandboxed).
7. Browser check: `make gallery`, then in light and in dark (the top bar's scheme toggle):
   http://localhost:5173/#/docs/getting-started, section "Charts": below the `pnpm add recharts react-is` block
   there is a new prose paragraph and a code block labelled `app/globals.css` with the two `@import`
   lines, styled like the page's other code blocks (same background and label in each scheme);
   http://localhost:5173/#/docs/project, section "Per-component CSS": the last paragraph is the
   marketing sentence, with `Hero`, `PricingTable`, `FeatureGrid` and the specifier as inline code
   readable in both schemes. Record what you saw for each of the four views.
8. Pitfalls: `guide.test.ts` checks stylesheet snippets against `fixtures/` only for
   `stylesheetSections`; the charts snippet has no fixture, so do not add it to that drift check.
