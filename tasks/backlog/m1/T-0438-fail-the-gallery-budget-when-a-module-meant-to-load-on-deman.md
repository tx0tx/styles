---
id: T-0438
title: Fail the gallery budget when a module meant to load on demand is in the first load
kind: chore
state: done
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
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0437]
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
All in `tools/initial-assets.test.ts` (created by T-0437), vitest project `tools`, `make test FILTER=initial-assets`; the code is in Build notes 2. The three `reports …` tests fail before this task because `checkGallery` ignores the new fields and returns `problems` equal to `[]` where one problem is expected (vitest does not typecheck; `make typecheck` additionally fails on the unknown fields). The two `accepts …`/`ignores …` tests are the positive controls: they pass before and after, and fail only if the new checks report a chunk or marker outside the first load. Write AC2's first.
- AC1 — `reports a lazy chunk that was not emitted` — `expect(report.problems).toEqual(["lazy chunk component-page was not emitted"])`.
- AC2 — `reports a lazy chunk that loads on first paint` — `expect(report.problems).toEqual(["component-page loads on first paint but must load on demand"])`; plus `accepts a lazy chunk that loads on demand` — `expect(report.problems).toEqual([])`.
- AC3 — `reports a forbidden marker in an initial script` — `expect(report.problems).toEqual(['initial JavaScript contains "partDocs"'])`; plus `ignores a forbidden marker in a lazy chunk` — `expect(report.problems).toEqual([])`.

In every one of these tests `initialJs` and `initialCss` are `Number.MAX_SAFE_INTEGER`, so the budget checks add no problem.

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
Split on 2026-11-29 from the original gallery-budget task (more than six criteria; that parent was removed, and its other leaf is T-0437): this leaf takes the parent's AC4, AC5, AC6 and AC7; AC6 ("a lazy chunk that `index.html` does not list gives no problem") is now AC2's positive control, since it was only ever the control for AC4 and AC5. Its code builds on T-0437's `tools/initial-assets.ts`; nothing in the current tree is touched beyond those files.
Pre-flighted 2026-11-29 against main after wave 4 (7cf2774) on a scratch copy. T-0437 left `GalleryRules { initialJs; initialCss }`, `checkGallery(html, assets, rules)`, `initialAssets` stripping `./` from URLs (so keys are `assets/<file>`), five rule literals in `initial-assets.test.ts`, and `GALLERY_RULES = { initialJs: 910_000, initialCss: 60_000 }`. The earlier "fails before" text claimed every test fails; the two controls pass before, which is now said. Build notes 2–4 were applied verbatim: before step 3, 3 failed and 8 passed; after, 11 passed, `tsc -p tools/tsconfig.json` clean, `make test` passed, and `make gallery-budget` printed `ok   initial JavaScript: 900284 / 910000 bytes gzipped` and `ok   initial CSS: 44353 / 60000 bytes gzipped` (with T-0211 and T-0360 also applied). Executor: haiku (every line is written out).

## Build notes
1. Read `tools/initial-assets.ts`, `tools/initial-assets.test.ts` and `tools/gallery-budget.ts` as T-0437 left them.
2. Append to the end of `tools/initial-assets.test.ts`, after the closing `});` of `describe("checkGallery", …)`, with a blank line before it:
   ```ts
   describe("checkGallery on-demand rules", () => {
     const ENTRY = '<script type="module" crossorigin src="./assets/index-a.js"></script>';
     const PRELOAD = '<link rel="modulepreload" crossorigin href="./assets/component-page-Ab1_x.js">';
     const LAZY = {
       initialJs: Number.MAX_SAFE_INTEGER,
       initialCss: Number.MAX_SAFE_INTEGER,
       lazyChunks: ["component-page"],
       forbiddenInInitial: [],
     };
     const MARKER = {
       initialJs: Number.MAX_SAFE_INTEGER,
       initialCss: Number.MAX_SAFE_INTEGER,
       lazyChunks: [],
       forbiddenInInitial: ["partDocs"],
     };
     const WITH_CHUNK = new Map([
       ["assets/index-a.js", "entry"],
       ["assets/component-page-Ab1_x.js", "page"],
     ]);

     it("reports a lazy chunk that loads on first paint", () => {
       const report = checkGallery(`${ENTRY}\n${PRELOAD}`, WITH_CHUNK, LAZY);
       expect(report.problems).toEqual([
         "component-page loads on first paint but must load on demand",
       ]);
     });

     it("accepts a lazy chunk that loads on demand", () => {
       const report = checkGallery(ENTRY, WITH_CHUNK, LAZY);
       expect(report.problems).toEqual([]);
     });

     it("reports a lazy chunk that was not emitted", () => {
       const report = checkGallery(ENTRY, new Map([["assets/index-a.js", "entry"]]), LAZY);
       expect(report.problems).toEqual(["lazy chunk component-page was not emitted"]);
     });

     it("reports a forbidden marker in an initial script", () => {
       const report = checkGallery(ENTRY, new Map([["assets/index-a.js", "x.partDocs"]]), MARKER);
       expect(report.problems).toEqual(['initial JavaScript contains "partDocs"']);
     });

     it("ignores a forbidden marker in a lazy chunk", () => {
       const assets = new Map([
         ["assets/index-a.js", "entry"],
         ["assets/page-b.js", "x.partDocs"],
       ]);
       const report = checkGallery(ENTRY, assets, MARKER);
       expect(report.problems).toEqual([]);
     });
   });
   ```
   `make test FILTER=initial-assets` then reports 3 failed, 8 passed (the three `reports …` tests fail).
3. `GalleryRules` in `tools/initial-assets.ts`: add `  lazyChunks: string[];` and `  forbiddenInInitial: string[];` after `  initialCss: number;`. In `tools/initial-assets.test.ts`, the five existing `checkGallery(…, { initialJs: …, initialCss: … })` literals each gain `lazyChunks: [], forbiddenInInitial: []` after `initialCss`, written one property per line as Biome formats them, for example:
   ```ts
       const report = checkGallery(HTML, ASSETS, {
         initialJs: js - 1,
         initialCss: css,
         lazyChunks: [],
         forbiddenInInitial: [],
       });
   ```
   (the other four keep their own `initialJs`/`initialCss` values and their first two arguments). In `tools/gallery-budget.ts` the rules line becomes:
   ```ts
   const GALLERY_RULES: GalleryRules = {
     initialJs: 910_000,
     initialCss: 60_000,
     lazyChunks: [],
     forbiddenInInitial: [],
   };
   ```
   (Leave the budget figures as they are.)
4. `tools/initial-assets.ts`: add directly after the line `const REMOTE = /^https?:/;`:
   ```ts
   const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
   ```
   and in `checkGallery`, directly after the closing `}` of the `for (const [label, total, budget] of …)` loop and before `return { lines, problems };`:
   ```ts
     for (const prefix of rules.lazyChunks) {
       const chunk = new RegExp(`^assets/${escapeRegExp(prefix)}-[A-Za-z0-9_-]+\\.js$`);
       const keys = [...assets.keys()].filter((key) => chunk.test(key));
       if (keys.length === 0) problems.push(`lazy chunk ${prefix} was not emitted`);
       else if (keys.some((key) => scripts.includes(key)))
         problems.push(`${prefix} loads on first paint but must load on demand`);
     }
     for (const marker of rules.forbiddenInInitial) {
       if (scripts.some((path) => assets.get(path)?.includes(marker)))
         problems.push(`initial JavaScript contains "${marker}"`);
     }
   ```
   (`escapeRegExp` makes a prefix such as `button.examples` match literally.) `make test FILTER=initial-assets` passes 11/11.
5. Gates: `make typecheck`, `make test`, `make gallery-budget` (must still exit 0 and print the two `ok` lines), and `make fmt` then `make lint` (both unsandboxed). No parallel task edits these three files; T-0306–T-0309 add recipes, which grow the gallery's first load, but that is measured on the merged tree, not here.
6. Pitfalls: `make test FILTER=initial-assets` filters by file name; never hard-code gzip sizes.

## Evidence
- Built by a Haiku builder from this specification, commit 6a3ea6e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2470 passed. `make test-react18`: 2470 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 909,463 / 920,000 JS. `make mcp-inspect`: stdio and http. `make test-consumers`: 3 built. `make test-e2e`: 11 passed.
