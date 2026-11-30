---
id: T-0363
title: Give the overlay components composed playgrounds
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
touches: [packages/styles/src/components/alert-dialog, packages/styles/src/components/drawer, packages/styles/src/components/popover, packages/styles/src/components/menu, packages/styles/manifest.generated.json, tools/gallery-budget.ts]
reuses: [T-0360]
profile: ""
relates_to: [T-0364, T-0365]
derived_from: "tasks/backlog/m1/T-0041-composed-playground.md (draft): 'Dialog, Drawer, Tabs, Menu etc.'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0360, T-0361]
---

## Outcome
AlertDialog, Drawer, Popover and Menu each have a composed playground that opens a real overlay from a trigger.

## Out of scope
- Dialog (done in T-0360), navigation components (T-0364), content and form components (T-0365).
- The gallery rendering path (T-0361); this task's files are proven by the generated suite and by the gallery build emitting each as its own chunk (AC4). How the overlays look in a browser is not checked (browser checks are not run).
- Sheet, Tooltip, HoverCard, ContextMenu and other multi-part components with no playground today: they keep none (T-0366's rule applies only to components that declare `playground`).

## Acceptance criteria
- AC1. Given the four playground files below, when `make generate` runs, then for each of `alert-dialog`, `drawer`, `popover` and `menu` the first line of `playgroundJsx` in `manifest.generated.json` is its root's opening tag with the spread: `<AlertDialog {...props}>`, `<Drawer {...props}>`, `<Popover {...props}>`, `<Menu {...props}>`.
- AC2. Given the generated suite, when `make test` runs, then `AlertDialog playground`, `Drawer playground`, `Popover playground` and `Menu playground` each pass `renders on the server` and `renders on the client without accessibility violations`. Positive control: before the files exist none of these four block names appears in the test output.
- AC3. Given each component's `meta.playground` after the change, when read from the manifest, then it equals the table below exactly.
- AC4. Given `GALLERY_RULES.lazyChunks` in `tools/gallery-budget.ts` extended with `"alert-dialog.playground"`, `"drawer.playground"`, `"popover.playground"` and `"menu.playground"`, when `make gallery-budget` runs, then it exits 0 (each playground file is emitted as its own chunk, loaded on demand, through T-0361's playground glob). Positive control: with the entries added and `alert-dialog.playground.tsx` not yet created, the same command fails with `error: lazy chunk alert-dialog.playground was not emitted` (observed on the pre-flight copy).

## The four files
Each file is `packages/styles/src/components/<slug>/<slug>.playground.tsx`, written exactly like `dialog.playground.tsx` (T-0360 Build notes 4): `export function Playground(props: <Root>Props) { return ( … ); }`, the JSX tree copied verbatim from the source example, with the root's opening tag replaced by `<Root {...props}>`. All four source roots carry no attributes today (`<AlertDialog>`, `<Drawer>`, `<Popover>`, `<Menu>`), so nothing moves into the meta. Imports: only the names the JSX uses, plus `type <Root>Props`, sorted by name as Biome sorts them; never `useState` (the playground has no hooks).

| Slug | Root | Source example (`<slug>.examples.tsx`) | Imports | `meta.playground` after |
|---|---|---|---|---|
| alert-dialog | `AlertDialog` | `DeleteProject` | `Button` from `../button/button.tsx`; `AlertDialog`, `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogHeader`, `type AlertDialogProps`, `AlertDialogTitle`, `AlertDialogTrigger` from `./alert-dialog.tsx` | `{}` (new: add `playground: {},` after `related`) |
| drawer | `Drawer` | `Settings` | `Button` from `../button/button.tsx`; `Input` from `../input/input.tsx`; `Drawer`, `DrawerBody`, `DrawerClose`, `DrawerContent`, `DrawerDescription`, `DrawerFooter`, `DrawerHeader`, `type DrawerProps`, `DrawerTitle`, `DrawerTrigger` from `./drawer.tsx` | `{ props: { side: "end" } }` (unchanged) |
| popover | `Popover` | `Basic` | `Button` from `../button/button.tsx`; `Popover`, `PopoverClose`, `PopoverContent`, `PopoverDescription`, `type PopoverProps`, `PopoverTitle`, `PopoverTrigger` from `./popover.tsx` | `{ props: { modal: false } }` (unchanged) |
| menu | `Menu` | `Actions` | `Button` from `../button/button.tsx`; `Menu`, `MenuContent`, `MenuItem`, `type MenuProps`, `MenuSeparator`, `MenuShortcut`, `MenuTrigger` from `./menu.tsx` | `{ props: { modal: true } }` (unchanged) |

One change to the copied JSX: in `drawer.playground.tsx` the label's `htmlFor` and the input's `id` become `drawer-playground-digest-email` (the `Settings` example uses `drawer-digest-email`; one page shows both, so the ids must differ). The longer id makes the `<Input …/>` line exceed Biome's line width, so write it as Biome formats it:
```tsx
            <Input
              id="drawer-playground-digest-email"
              type="email"
              defaultValue="alex@company.com"
            />
```

## Cases not decided here
None: the four inputs are fixed by the table; generator failures are T-0360's.

## Tests to write first
- AC1 — after `make generate`, `jq -r '.components[] | select(.slug == "alert-dialog" or .slug == "drawer" or .slug == "popover" or .slug == "menu") | "\(.slug) \((.playgroundJsx // "none") | split("\n")[0])"' packages/styles/manifest.generated.json` prints exactly `alert-dialog <AlertDialog {...props}>`, `drawer <Drawer {...props}>`, `menu <Menu {...props}>`, `popover <Popover {...props}>` (manifest order); before the files exist each line ends `none`. Recorded in the report.
- AC2 — the generated suite in `packages/styles/src/manifest.test.tsx` (vitest project `styles`, from T-0360) — `make test FILTER="manifest.test --reporter=verbose" | grep -c "AlertDialog playground\|Drawer playground\|Popover playground\|Menu playground"` prints `8` (two passing tests per block) and `make test` passes; before the files exist it prints `0`.
- AC3 — `jq -c '.components[] | select(.slug == "alert-dialog" or .slug == "drawer" or .slug == "popover" or .slug == "menu") | [.slug, .playground]' packages/styles/manifest.generated.json` prints exactly `["alert-dialog",{}]`, `["drawer",{"props":{"side":"end"}}]`, `["menu",{"props":{"modal":true}}]`, `["popover",{"props":{"modal":false}}]`; before the change the first is `["alert-dialog",null]`. Recorded in the report.
- AC4 — `make gallery-budget` after adding the four `lazyChunks` entries (Build notes 2) and before creating any playground file: fails with `error: lazy chunk alert-dialog.playground was not emitted`; after all four files: exits 0.

## Provides
- `alert-dialog.playground.tsx`, `drawer.playground.tsx`, `popover.playground.tsx`, `menu.playground.tsx`, each `export function Playground(props: <Root>Props)`.
- `playgroundJsx` in the manifest for these four slugs (AC1); T-0366 relies on `drawer`, `popover` and `menu` having it.

## Relies on
- T-0360 — the `<slug>.playground.tsx` convention, `extractPlaygroundJsx(slug: string, rootName: string, source: string): string`'s accepted shape, `dialog.playground.tsx` as the pattern, and the generated `"$name playground"` suite in `manifest.test.tsx`.
- T-0361 — the composed path (`ComponentPage` renders `<slug>.playground.tsx`'s `Playground` export when `component.playgroundJsx` is set) and `GALLERY_RULES.lazyChunks` including `"dialog.playground"`, for AC4.

## Contract
Additive data only: new optional `playgroundJsx` values in the published manifest, and a new `playground` entry for AlertDialog. No export, prop, token, class or CSS variable changes. Commit as `feat:`.

## Measurement
- Benchmark: None: no hot path.
- Size: `make pack-check` passes (playground files never ship, by T-0360).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None beyond the source examples named in the table.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: T-0360 (`dialog.playground.tsx` and `playground: {}` in `dialog.meta.ts`). Pre-flighted 2026-11-30 on a scratch copy of main with wave 8 (T-0353, T-0361, T-0433) applied, together with T-0362, T-0364 and T-0365: the four files and meta edits applied as written; the AC1 and AC3 `jq` outputs matched exactly before and after; all eight playground tests passed; `make typecheck`, `make test` (143 files, 2583 tests) and `make gallery-budget` passed, and AC4's positive control was observed; Biome reported nothing on the new files once the drawer `Input` was wrapped. Defects fixed from the earlier draft: the browser AC4 became the `gallery-budget` lazy-chunk check (browser checks are not run); the drawer playground's `Input` line needs Biome's wrapping; `make test` does not print block names, so AC2 uses the verbose reporter. Shared files: `tools/gallery-budget.ts` is also edited by T-0364 (inserts after `"recipe-route",`), T-0365 (after `"theme-picker-page",`) and T-0372 (after `"dialog.playground",`); this task inserts only after `"getting-started-page",`; `git merge-file` merged all four cleanly. `packages/styles/manifest.generated.json` is regenerated by T-0364 and T-0365 too; their per-component changes merged cleanly with `git merge-file`; on any conflict, rerun `make generate` rather than hand-merge. Executor: sonnet.

## Build notes
1. Open `packages/styles/src/components/dialog/dialog.playground.tsx` (the pattern), then each source example named in the table.
2. In `tools/gallery-budget.ts` `GALLERY_RULES.lazyChunks`, directly after the line `    "getting-started-page",`, insert these four lines and change nothing else in the file:
   ```ts
       "alert-dialog.playground",
       "drawer.playground",
       "popover.playground",
       "menu.playground",
   ```
   Run `make gallery-budget` and see AC4's failure.
3. For each slug: create the file per the table, set `meta.playground` per the table (only `alert-dialog.meta.ts` changes: add `  playground: {},` on the line after `  related: ["Dialog", "Button", "ToastProvider"],`), run `make generate`. When `make generate` fails, its message names the shape problem; fix the playground file, never the generator.
4. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check`, `make gallery-budget`, `make lint` (Trunk needs an unsandboxed run; when it cannot run, say so in the report). Then the AC1, AC2 and AC3 commands.
5. Component-contract pitfalls that apply: popups render outside the example container, so axe in the generated suite sees only the closed trigger — that is expected; keep the examples' copy (no lorem ipsum); do not edit the component files themselves.
6. Commit message: `feat: composed playgrounds for alert dialog, drawer, popover and menu`.

## Evidence
- Built by a Sonnet builder from this specification, commit d312512, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2598 passed. `make test-react18`: 2598 passed. `make gallery-budget`: 148,302 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
