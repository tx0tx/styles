---
id: T-0365
title: Give seven content components composed playgrounds
kind: feature
state: draft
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
touches: [packages/styles/src/components/accordion, packages/styles/src/components/list, packages/styles/src/components/description-list, packages/styles/src/components/bento-grid, packages/styles/src/components/stepper, packages/styles/src/components/toggle-group, packages/styles/src/components/radio, packages/styles/manifest.generated.json]
reuses: [T-0360]
profile: ""
relates_to: [T-0363, T-0364]
derived_from: "tasks/backlog/m1/T-0041-composed-playground.md (draft): 'Dialog, Drawer, Tabs, Menu etc.'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Accordion, List, DescriptionList, BentoGrid, Stepper, ToggleGroup and RadioGroup each have a composed playground that shows the component with its items.

## Out of scope
- Overlays (T-0363), navigation (T-0364), the gallery path (T-0361).
- Card, Alert, Hero, Fieldset, Blockquote, Checkbox and Testimonial: their bare-root playgrounds set `children`, so they already render something; unchanged.

## Acceptance criteria
- AC1. Given the seven playground files below, when `make generate` runs, then each of `accordion`, `list`, `description-list`, `bento-grid`, `stepper`, `toggle-group` and `radio` has a `playgroundJsx` in `manifest.generated.json` whose first line is its root's opening tag with the spread (`<Accordion {...props}>`, `<List {...props}>`, `<DescriptionList {...props}>`, `<BentoGrid {...props}>`, `<Stepper {...props}>`, `<ToggleGroup {...props}>`, `<RadioGroup {...props}>`).
- AC2. Given the generated suite, when `make test` runs, then the seven blocks `Accordion playground`, `List playground`, `DescriptionList playground`, `BentoGrid playground`, `Stepper playground`, `ToggleGroup playground` and `RadioGroup playground` pass `renders on the server` and `renders on the client without accessibility violations`. Positive control: before the files exist none of these block names appears in the test output.
- AC3. Given each component's `meta.playground` after the change, when read from the manifest, then it equals the table below exactly, with key order as stated in "The seven files".
- AC4. Given the dev gallery (http://localhost:5173) with T-0361's composed path, when `#/components/accordion`, `#/components/list`, `#/components/description-list`, `#/components/bento-grid`, `#/components/stepper`, `#/components/toggle-group` and `#/components/radio` are opened in light and in dark, then each Playground preview frame shows the composed component with its items in the scheme's colours (light: paper surface, dark ink text; dark: dark surface, light text); checking List `ordered` shows numbers, setting DescriptionList `layout` to `stacked` stacks terms over details, setting Stepper `current` to `2` advances the active step, and setting RadioGroup `orientation` to `vertical` stacks the options; each change also shows in the code block's first line.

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
- AC2 — the generated suite in `packages/styles/src/manifest.test.tsx` (vitest project `styles`, from T-0360), `make test` — the seven blocks appear and pass; before the files exist they are absent. Add one file at a time and rerun `make generate && make test`.
- AC3 — `jq -c '.components[] | select(.slug == "accordion" or .slug == "list" or .slug == "description-list" or .slug == "bento-grid" or .slug == "stepper" or .slug == "toggle-group" or .slug == "radio") | [.slug, .playground]' packages/styles/manifest.generated.json` prints exactly `["accordion",{"props":{"defaultValue":["shipping"],"style":{"maxWidth":"32rem"}}}]`, `["bento-grid",{"props":{"columns":3}}]`, `["description-list",{"props":{"layout":"horizontal","dividers":true,"style":{"maxWidth":"32rem"}}}]`, `["list",{"props":{"ordered":false,"spacing":"normal"}}]`, `["radio",{"props":{"aria-label":"Billing period","orientation":"horizontal","defaultValue":"monthly"}}]`, `["stepper",{"props":{"current":1,"orientation":"horizontal","aria-label":"Checkout progress"}}]`, `["toggle-group",{"props":{"aria-label":"Layout","defaultValue":["list"]}}]`; before the change the accordion line ends `null` and bento-grid shows `4`. Recorded in the report.
- AC4 — browser check, light and dark, recorded in the report.

## Provides
- Seven `<slug>.playground.tsx` files, each `export function Playground(props: <Root>Props)` (for radio the type is `RadioGroupProps`).
- `playgroundJsx` in the manifest for these seven slugs (AC1); T-0366 relies on `list`, `description-list`, `bento-grid`, `stepper`, `toggle-group` and `radio` having it.

## Relies on
- T-0360 — the `<slug>.playground.tsx` convention, `extractPlaygroundJsx(slug: string, rootName: string, source: string): string`'s accepted shape, `dialog.playground.tsx` as the pattern, and the generated `"$name playground"` suite.
- T-0361 — the gallery's composed playground path, for AC4 only (edge proposed in the grooming report).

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

## Build notes
1. Open `dialog.playground.tsx` (pattern) and each source example in the table.
2. Because the gallery remounts the preview whenever a control changes (`ErrorBoundary key={JSON.stringify(changed)}`), `defaultValue` props re-apply on every change; no controlled state is needed.
3. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`, `make lint` (unsandboxed; when it cannot run, say so). Then the AC1 and AC3 `jq` checks and the AC4 browser check.
4. Contract pitfalls: no inline styles for variants (the `style` maxWidth here is layout, copied from the example); no component file edits.
