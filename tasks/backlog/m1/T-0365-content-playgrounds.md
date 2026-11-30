---
id: T-0365
title: Give seven content components composed playgrounds
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0041
implements: []
depends_on: [T-0360, T-0361]
awaits: []
lanes: []
touches: [packages/styles/src/components/accordion, packages/styles/src/components/list, packages/styles/src/components/description-list, packages/styles/src/components/bento-grid, packages/styles/src/components/stepper, packages/styles/src/components/toggle-group, packages/styles/src/components/radio, packages/styles/manifest.generated.json, tools/gallery-budget.ts]
reuses: [T-0360]
profile: ""
relates_to: [T-0363, T-0364]
derived_from: "tasks/backlog/m1/T-0041-composed-playground.md (draft): 'Dialog, Drawer, Tabs, Menu etc.'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0360, T-0361]
---

## Outcome
Accordion, List, DescriptionList, BentoGrid, Stepper, ToggleGroup and RadioGroup each have a composed playground that shows the component with its items.

## Out of scope
- Overlays (T-0363), navigation (T-0364), the gallery path (T-0361).
- How the playgrounds look in a browser: not checked (browser checks are not run); AC4 proves the gallery build emits each file.
- Card, Alert, Hero, Fieldset, Blockquote, Checkbox and Testimonial: their bare-root playgrounds set `children`, so they already render something; unchanged.

## Acceptance criteria
- AC1. Given the seven playground files below, when `make generate` runs, then each of `accordion`, `list`, `description-list`, `bento-grid`, `stepper`, `toggle-group` and `radio` has a `playgroundJsx` in `manifest.generated.json` whose first line is its root's opening tag with the spread (`<Accordion {...props}>`, `<List {...props}>`, `<DescriptionList {...props}>`, `<BentoGrid {...props}>`, `<Stepper {...props}>`, `<ToggleGroup {...props}>`, `<RadioGroup {...props}>`).
- AC2. Given the generated suite, when `make test` runs, then the seven blocks `Accordion playground`, `List playground`, `DescriptionList playground`, `BentoGrid playground`, `Stepper playground`, `ToggleGroup playground` and `RadioGroup playground` pass `renders on the server` and `renders on the client without accessibility violations`. Positive control: before the files exist none of these block names appears in the test output.
- AC3. Given each component's `meta.playground` after the change, when read from the manifest, then it equals the table below exactly, with key order as stated in "The seven files".
- AC4. Given `GALLERY_RULES.lazyChunks` in `tools/gallery-budget.ts` extended with `"accordion.playground"`, `"list.playground"`, `"description-list.playground"`, `"bento-grid.playground"`, `"stepper.playground"`, `"toggle-group.playground"` and `"radio.playground"`, when `make gallery-budget` runs, then it exits 0 (each playground file is emitted as its own chunk, loaded on demand, through T-0361's playground glob). Positive control: with the entries added and the playground files not yet created, the same command fails with `error: lazy chunk accordion.playground was not emitted` (observed for an absent file on the pre-flight copy).

## The seven files
Each is `packages/styles/src/components/<slug>/<slug>.playground.tsx`, written exactly like `dialog.playground.tsx` (T-0360 Build notes 4): the JSX copied verbatim from the source example except that the root element's attributes are removed and `{...props}` is put in their place. Those root attributes move into `meta.playground.props`, merged over the props already there: the example's value wins, existing keys keep their position, new keys go last in the order they appear in the example. Imports: only the names listed, from `./<slug>.tsx`, sorted by name as Biome sorts them; never `useState`.

| Slug | Root | Source example | Root attributes in the example | Imports from `./<slug>.tsx` | `meta.playground` after |
|---|---|---|---|---|---|
| accordion | `Accordion` | `Single` | `defaultValue={["shipping"]}`, `style={{ maxWidth: "32rem" }}` | `Accordion`, `AccordionContent`, `AccordionItem`, `type AccordionProps`, `AccordionTrigger` | `{ props: { defaultValue: ["shipping"], style: { maxWidth: "32rem" } } }` (new: add after `related`) |
| list | `List` | `Unordered` | none | `List`, `ListItem`, `type ListProps` | `{ props: { ordered: false, spacing: "normal" } }` (unchanged) |
| description-list | `DescriptionList` | `Horizontal` | `style={{ maxWidth: "32rem" }}` | `DescriptionDetails`, `DescriptionList`, `type DescriptionListProps`, `DescriptionTerm` | `{ props: { layout: "horizontal", dividers: true, style: { maxWidth: "32rem" } } }` |
| bento-grid | `BentoGrid` | `ThreeColumns` | `columns={3}` | `BentoGrid`, `type BentoGridProps`, `BentoItem` | `{ props: { columns: 3 } }` (was `columns: 4`) |
| stepper | `Stepper` | `Horizontal` | `current={1}`, `aria-label="Checkout progress"` | `Step`, `Stepper`, `type StepperProps` | `{ props: { current: 1, orientation: "horizontal", "aria-label": "Checkout progress" } }` |
| toggle-group | `ToggleGroup` | `SingleSelect` | `aria-label="Layout"`, `defaultValue={["list"]}` | `ToggleGroup`, `ToggleGroupItem`, `type ToggleGroupProps` | `{ props: { "aria-label": "Layout", defaultValue: ["list"] } }` (was `"aria-label": "View"`) |
| radio | `RadioGroup` | `Horizontal` | `orientation="horizontal"`, `defaultValue="monthly"`, `aria-label="Billing period"` | `Radio`, `RadioGroup`, `type RadioGroupProps` | `{ props: { "aria-label": "Billing period", orientation: "horizontal", defaultValue: "monthly" } }` (was `"aria-label": "Plan"`) |

## Cases not decided here
None: the inputs are fixed by the table.

## Tests to write first
- AC1 — after `make generate`, `jq -r '.components[] | select(.slug == "accordion" or .slug == "list" or .slug == "description-list" or .slug == "bento-grid" or .slug == "stepper" or .slug == "toggle-group" or .slug == "radio") | "\(.slug) \((.playgroundJsx // "none") | split("\n")[0])"' packages/styles/manifest.generated.json` prints exactly, in manifest order: `accordion <Accordion {...props}>`, `bento-grid <BentoGrid {...props}>`, `description-list <DescriptionList {...props}>`, `list <List {...props}>`, `radio <RadioGroup {...props}>`, `stepper <Stepper {...props}>`, `toggle-group <ToggleGroup {...props}>`; before the files exist every line ends `none`. Recorded in the report.
- AC2 — the generated suite in `packages/styles/src/manifest.test.tsx` (vitest project `styles`, from T-0360) — `make test FILTER="manifest.test --reporter=verbose" | grep -c "Accordion playground\|List playground\|DescriptionList playground\|BentoGrid playground\|Stepper playground\|ToggleGroup playground\|RadioGroup playground"` prints `14` (two passing tests per block) and `make test` passes; before the files exist it prints `0`.
- AC3 — `jq -c '.components[] | select(.slug == "accordion" or .slug == "list" or .slug == "description-list" or .slug == "bento-grid" or .slug == "stepper" or .slug == "toggle-group" or .slug == "radio") | [.slug, .playground]' packages/styles/manifest.generated.json` prints exactly `["accordion",{"props":{"defaultValue":["shipping"],"style":{"maxWidth":"32rem"}}}]`, `["bento-grid",{"props":{"columns":3}}]`, `["description-list",{"props":{"layout":"horizontal","dividers":true,"style":{"maxWidth":"32rem"}}}]`, `["list",{"props":{"ordered":false,"spacing":"normal"}}]`, `["radio",{"props":{"aria-label":"Billing period","orientation":"horizontal","defaultValue":"monthly"}}]`, `["stepper",{"props":{"current":1,"orientation":"horizontal","aria-label":"Checkout progress"}}]`, `["toggle-group",{"props":{"aria-label":"Layout","defaultValue":["list"]}}]`; before the change the accordion line ends `null` and bento-grid shows `4`. Recorded in the report.
- AC4 — `make gallery-budget` after adding the seven `lazyChunks` entries (Build notes 2) and before creating any playground file: fails with `error: lazy chunk accordion.playground was not emitted`; after all seven files: exits 0.

## Provides
- Seven `<slug>.playground.tsx` files, each `export function Playground(props: <Root>Props)` (for radio the type is `RadioGroupProps`).
- `playgroundJsx` in the manifest for these seven slugs (AC1); T-0366 relies on `list`, `description-list`, `bento-grid`, `stepper`, `toggle-group` and `radio` having it.

## Relies on
- T-0360 — the `<slug>.playground.tsx` convention, `extractPlaygroundJsx(slug: string, rootName: string, source: string): string`'s accepted shape, `dialog.playground.tsx` as the pattern, and the generated `"$name playground"` suite.
- T-0361 — the composed path (`ComponentPage` renders `<slug>.playground.tsx`'s `Playground` export when `component.playgroundJsx` is set) and `GALLERY_RULES.lazyChunks` including `"dialog.playground"`, for AC4.

## Contract
Additive data only: new optional `playgroundJsx` values in the published manifest and updated playground props. Commit as `feat:`.

## Measurement
- Benchmark: None: no hot path. Size: `make pack-check` passes.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None beyond the source examples in the table.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: T-0360 (`dialog.playground.tsx`). Pre-flighted 2026-11-30 on a scratch copy of main with wave 8 (T-0353, T-0361, T-0433) applied, together with T-0362, T-0363 and T-0364: the seven files and six meta edits applied as written; the AC1 and AC3 `jq` outputs matched exactly before and after; all fourteen playground tests passed; `make typecheck`, `make test` (143 files, 2583 tests) and `make gallery-budget` passed; Biome reported nothing once the radio and stepper meta lines were wrapped as Build notes 3 gives them. Defects fixed from the earlier draft: the browser AC4 became the `gallery-budget` lazy-chunk check; `make test` does not print block names, so AC2 uses the verbose reporter; the radio and stepper meta lines exceed Biome's width and are written out in their formatted form. Shared files: `tools/gallery-budget.ts` is also edited by T-0363 (after `"getting-started-page",`), T-0364 (after `"recipe-route",`) and T-0372 (after `"dialog.playground",`); this task inserts only after `"theme-picker-page",`; `git merge-file` merged all four cleanly. `packages/styles/manifest.generated.json` is regenerated by T-0363 and T-0364 too; the per-component changes merged cleanly with `git merge-file`. Executor: sonnet.

## Build notes
1. Open `packages/styles/src/components/dialog/dialog.playground.tsx` (pattern) and each source example in the table.
2. In `tools/gallery-budget.ts` `GALLERY_RULES.lazyChunks`, directly after the line `    "theme-picker-page",`, insert these seven lines and change nothing else in the file:
   ```ts
       "accordion.playground",
       "list.playground",
       "description-list.playground",
       "bento-grid.playground",
       "stepper.playground",
       "toggle-group.playground",
       "radio.playground",
   ```
   Run `make gallery-budget` and see AC4's failure.
3. For each slug: create the file per the table and run `make generate`. Meta edits, each replacing the existing `playground` line (or, for accordion, added on the line after `  related: ["Collapsible", "Tabs"],`); List's meta does not change:
   - `accordion.meta.ts`: `  playground: { props: { defaultValue: ["shipping"], style: { maxWidth: "32rem" } } },`
   - `description-list.meta.ts`: `  playground: { props: { layout: "horizontal", dividers: true, style: { maxWidth: "32rem" } } },`
   - `bento-grid.meta.ts`: `  playground: { props: { columns: 3 } },`
   - `toggle-group.meta.ts`: `  playground: { props: { "aria-label": "Layout", defaultValue: ["list"] } },`
   - `stepper.meta.ts`, three lines:
     ```ts
       playground: {
         props: { current: 1, orientation: "horizontal", "aria-label": "Checkout progress" },
       },
     ```
   - `radio.meta.ts`, three lines:
     ```ts
       playground: {
         props: { "aria-label": "Billing period", orientation: "horizontal", defaultValue: "monthly" },
       },
     ```
   When `make generate` fails, its message names the shape problem; fix the playground file, never the generator.
4. Because the gallery remounts the preview whenever a control changes (`ErrorBoundary key={JSON.stringify(changed)}`), `defaultValue` props re-apply on every change; no controlled state is needed.
5. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`, `make gallery-budget`, `make lint` (Trunk needs an unsandboxed run; when it cannot run, say so in the report). Then the AC1, AC2 and AC3 commands.
6. Contract pitfalls: no inline styles for variants (the `style` maxWidth here is layout, copied from the example); no component file edits.
7. Commit message: `feat: composed playgrounds for seven content components`.

## Evidence
- Built by a Sonnet builder from this specification, commit d312512, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2598 passed. `make test-react18`: 2598 passed. `make gallery-budget`: 148,302 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
