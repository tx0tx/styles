---
id: T-0438
title: Fail the gallery budget when a module meant to load on demand is in the first load
kind: chore
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0350
decomposed_as: lazy
implements: []
depends_on: [T-0437]
awaits: []
lanes: []
touches: [tools/initial-assets.ts, tools/initial-assets.test.ts, tools/gallery-budget.ts]
reuses: [T-0437]
relates_to: [T-0351, T-0352, T-0353]
derived_from: "E-005 (Docs never drift): the gallery code-split plan (T-0351, T-0352, T-0353) needs its first-load budget checked by a make target"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
`make gallery-budget` fails when a module meant to load on demand is pulled into the gallery's first load.

## Out of scope
- The gzip budgets, `initialAssets`, the `gallery-budget` make target and CI wiring: T-0437.
- Naming any real chunk or marker: this task starts `lazyChunks` and `forbiddenInInitial` empty, so `make gallery-budget` still passes on the current tree. T-0351, T-0352, T-0353, T-0372 and T-0374 append to them.

## Acceptance criteria
- AC1. Given `rules.lazyChunks = ["component-page"]` and no asset key matching `assets/component-page-<hash>.js`, when `checkGallery` runs, then `problems` equals `["lazy chunk component-page was not emitted"]`. Positive control: AC2's control, where `assets/component-page-Ab1_x.js` is emitted and not initial, gives `problems` equal to `[]`.
- AC2. Given `rules.lazyChunks = ["component-page"]` and an asset `assets/component-page-Ab1_x.js` that `index.html` lists as a modulepreload, when `checkGallery` runs, then `problems` equals `["component-page loads on first paint but must load on demand"]`. Positive control: the same asset with `index.html` not listing it gives `problems` equal to `[]`.
- AC3. Given `rules.forbiddenInInitial = ["partDocs"]`, when an initial script's text contains `partDocs`, then `problems` equals `['initial JavaScript contains "partDocs"']`. Positive control: the same text placed only in a non-initial asset gives `problems` equal to `[]`.

## Cases not decided here
- A prefix containing regular-expression characters (such as `button.examples`): matched literally (Build notes 4), covered by the escape in the matcher; no separate test.
- A prefix that matches several emitted chunks: any one of them being initial reports the problem once for that prefix.
- A forbidden marker found in several initial scripts: reported once per marker.
- Empty `lazyChunks` and `forbiddenInInitial`: no problems from these checks; T-0437's tests and `GALLERY_RULES` use them empty.

## Tests to write first
All in `tools/initial-assets.test.ts` (created by T-0437), vitest project `tools`, `make test FILTER=initial-assets`. Each fails before this task because `GalleryRules` has no `lazyChunks`/`forbiddenInInitial` field (the test does not typecheck and vitest reports no problem where one is expected). Write AC2's first.
- AC1 — `reports a lazy chunk that was not emitted` — `expect(report.problems).toEqual(["lazy chunk component-page was not emitted"])`.
- AC2 — `reports a lazy chunk that loads on first paint` — `expect(report.problems).toEqual(["component-page loads on first paint but must load on demand"])`; plus `accepts a lazy chunk that loads on demand` — `expect(report.problems).toEqual([])`.
- AC3 — `reports a forbidden marker in an initial script` — `expect(report.problems).toEqual(['initial JavaScript contains "partDocs"'])`; plus `ignores a forbidden marker in a lazy chunk` — `expect(report.problems).toEqual([])`.

In every one of these tests, set `initialJs` and `initialCss` to `Number.MAX_SAFE_INTEGER` so the budget checks add no problem.

## Provides
- `GalleryRules` in `tools/initial-assets.ts` becomes `export interface GalleryRules { initialJs: number; initialCss: number; lazyChunks: string[]; forbiddenInInitial: string[] }`; `checkGallery` checks the two new fields (AC1–AC3).
- `GALLERY_RULES` in `tools/gallery-budget.ts` with `lazyChunks: []` and `forbiddenInInitial: []`, which T-0351, T-0352, T-0353, T-0372 and T-0374 append to.

## Relies on
- T-0437 — `export function checkGallery(html: string, assets: ReadonlyMap<string, string>, rules: GalleryRules): GalleryReport`, `export interface GalleryRules { initialJs: number; initialCss: number }`, `initialAssets(html: string): InitialAssets`, `tools/initial-assets.test.ts`, `const GALLERY_RULES: GalleryRules` in `tools/gallery-budget.ts`, the `gallery-budget` make target and the ratchet rule.

## Contract
None: build tooling only; no package export, prop, token or CSS variable changes.

## Measurement
- Benchmark: None: the first load is unchanged (both lists start empty); `make gallery-budget` must still exit 0 with T-0437's budgets.
- Eval gate: None: not a retrieval or agent feature.

## Telemetry
None: a build check emits none.

## Fixtures
Inline in `tools/initial-assets.test.ts`: an `index.html` with `<script type="module" crossorigin src="./assets/index-a.js"></script>` (plus, for AC2, `<link rel="modulepreload" crossorigin href="./assets/component-page-Ab1_x.js">`) and a `Map` with `assets/index-a.js` and, for AC2 and its control, `assets/component-page-Ab1_x.js`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Split from T-0350 on 2026-11-29 (more than six criteria): this leaf takes T-0350's AC4, AC5, AC6 and AC7; AC6 ("a lazy chunk that `index.html` does not list gives no problem") is now AC2's positive control, since it was only ever the control for AC4 and AC5. Its code builds on T-0437's `tools/initial-assets.ts`, which does not exist yet; nothing in the current tree is touched beyond those files.

## Build notes
1. Read `tools/initial-assets.ts`, `tools/initial-assets.test.ts` and `tools/gallery-budget.ts` as T-0437 left them.
2. Write the three tests (five `it` blocks) above; `make test FILTER=initial-assets` fails.
3. `GalleryRules`: add `lazyChunks: string[];` and `forbiddenInInitial: string[];` after `initialCss`. Add `lazyChunks: [], forbiddenInInitial: []` to every `GalleryRules` object literal in `tools/initial-assets.test.ts` and to `GALLERY_RULES` in `tools/gallery-budget.ts`; `make typecheck` names any literal still missing them.
4. `checkGallery`: after the CSS check, (e) for each `lazyChunks` prefix `p`: no key of `assets` matches → problem `lazy chunk ${p} was not emitted`; otherwise, a matching key among the initial scripts → `${p} loads on first paint but must load on demand` (once per prefix); (f) each `forbiddenInInitial` marker found in any initial script's text → `initial JavaScript contains "${marker}"` (once per marker). A key matches prefix `p` when it matches `new RegExp(`^assets/${escapeRegExp(p)}-[A-Za-z0-9_-]+\\.js$`)`, with the module-level helper `const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");` (`.` occurs in names like `button.examples`).
5. Gates: `make typecheck`, `make test`, `make gallery-budget` (must still exit 0), and `make lint` (needs an unsandboxed run; when it cannot run, say so in the report and list it as not run).
6. Pitfalls: `make test FILTER=initial-assets` filters by file name; never hard-code gzip sizes.
