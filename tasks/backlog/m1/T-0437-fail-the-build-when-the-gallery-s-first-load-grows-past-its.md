---
id: T-0437
title: Fail the build when the gallery's first load grows past its gzip budget
kind: chore
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0350
decomposed_as: budget
implements: []
depends_on: [T-0006, T-0320, T-0423]
awaits: []
lanes: []
touches: [tools/initial-assets.ts, tools/initial-assets.test.ts, tools/gallery-budget.ts, Makefile, .github/workflows/ci.yml]
reuses: [T-0006]
relates_to: [T-0438, T-0006, T-0212]
derived_from: "E-005 (Docs never drift): the gallery code-split plan (T-0351, T-0352, T-0353) needs its first-load budget checked by a make target"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
`make gallery-budget` fails when the JavaScript or CSS the gallery loads before its first render grows past a gzip budget.

## Out of scope
- Lazy-chunk and forbidden-marker rules (a module meant to load on demand pulled into the first load): T-0438, which adds `lazyChunks` and `forbiddenInInitial` to `GalleryRules` and `GALLERY_RULES`.
- Splitting any page or module out of the first load: T-0351 (route pages), T-0352 (component examples), T-0353 (manifest index). This task sets the budgets to today's measurement, so it passes on the current tree.
- The final budget figure: each split task lowers the budget by the ratchet rule (Build notes 7); D-025 asks the owner whether to adopt a fixed target.
- Library package budgets (`make pack-check`): T-0006 (JavaScript entries) and T-0212 (main stylesheet).
- Fonts (`*.woff2`): not counted; the browser fetches them only when text uses them.

## Acceptance criteria
- AC1. Given a built `index.html` containing, in this order, `<script type="module" crossorigin src="./assets/index-a.js"></script>`, `<link rel="modulepreload" crossorigin href="./assets/x.js">`, the same modulepreload tag again, `<link rel="modulepreload" crossorigin href="./assets/y.js">`, `<link rel="stylesheet" href="https://fonts.example/a.css">` and `<link rel="stylesheet" crossorigin href="./assets/index-b.css">`, when `initialAssets(html)` runs, then it returns `{ scripts: ["assets/index-a.js", "assets/x.js", "assets/y.js"], stylesheets: ["assets/index-b.css"] }` (leading `./` stripped, module scripts first then preloads, order of appearance, no duplicates, `http:`/`https:` URLs skipped).
- AC2. Given initial scripts whose gzipped sizes total `js` bytes and `rules.initialJs = js - 1`, when `checkGallery` runs, then `problems` equals `[`initial JavaScript is ${js} bytes gzipped, over its ${js - 1}-byte budget`]`. Positive control: the same fixture with `initialJs = js` and `initialCss` equal to the CSS total gives `problems` equal to `[]`.
- AC3. Given initial stylesheets whose gzipped sizes total `css` bytes and `rules.initialCss = css - 1`, when `checkGallery` runs, then `problems` equals `[`initial CSS is ${css} bytes gzipped, over its ${css - 1}-byte budget`]`. Positive control: AC2's within-budget case.
- AC4. Given the current tree, when `make gallery-budget` runs, then it builds the gallery, prints one line per budget in the form `ok   initial JavaScript: <n> / <budget> bytes gzipped` and `ok   initial CSS: <n> / <budget> bytes gzipped`, then `gallery-budget: first load is within budget`, and exits 0. Positive control: with `GALLERY_RULES.initialJs` temporarily set to `1` it exits 2 (the script exits 1; make prints `Error 1` and exits 2) and prints a stderr line starting `error: initial JavaScript is` (manual check, reverted before commit).

## Cases not decided here
- An `index.html` with no module script (a broken build): `initialAssets` returns `scripts: []` and `checkGallery` reports `no initial script found in index.html` — extra test `reports a build with no entry script`.
- An initial asset listed in `index.html` but missing from the `assets` map: reported as `index.html references assets/x.js but it was not built`, and counted as 0 bytes — extra test `reports an initial asset that was not built`.
- Repeated tags for one file: de-duplicated (AC1).
- Lazy chunks and forbidden markers: T-0438.
- Final budget figures: decided by T-0351, T-0352 and T-0353 by the ratchet rule, and by D-025.

## Tests to write first
All in `tools/initial-assets.test.ts`, vitest project `tools`, run with `make test FILTER=initial-assets`. Every test first fails on the import of `./initial-assets.ts`, which does not exist until this task adds it. Write AC1's test first.
- AC1 — `lists the entry script, preloaded chunks and stylesheets in order` — `expect(initialAssets(html)).toEqual({ scripts: ["assets/index-a.js", "assets/x.js", "assets/y.js"], stylesheets: ["assets/index-b.css"] })`.
- AC2 — `reports initial JavaScript over budget` — `expect(report.problems).toEqual([`initial JavaScript is ${js} bytes gzipped, over its ${js - 1}-byte budget`])`, with `js` computed in the test as the sum of `gzipSync(Buffer.from(text)).length` over the fixture scripts; plus `passes when both totals are within budget` — `expect(report.problems).toEqual([])`.
- AC3 — `reports initial CSS over budget` — `expect(report.problems).toEqual([`initial CSS is ${css} bytes gzipped, over its ${css - 1}-byte budget`])`.
- AC4 — run `make gallery-budget` (exit 0, the two `ok` lines), then the `initialJs: 1` edit (make exits 2 because the script exits 1; `error: initial JavaScript is` on stderr), both recorded in the report; not automated because it needs a full build. Fails before this task because the make target does not exist (`make: *** No rule to make target 'gallery-budget'`).
- Extra (Cases not decided) — `reports a build with no entry script` (`expect(report.problems).toContain("no initial script found in index.html")`) and `reports an initial asset that was not built` (`expect(report.problems).toContain("index.html references assets/x.js but it was not built")`).

## Provides
- `tools/initial-assets.ts`:
  - `export interface InitialAssets { scripts: string[]; stylesheets: string[] }`
  - `export function initialAssets(html: string): InitialAssets` (AC1)
  - `export interface GalleryRules { initialJs: number; initialCss: number }` (T-0438 adds `lazyChunks` and `forbiddenInInitial`)
  - `export interface GalleryReport { lines: string[]; problems: string[] }`
  - `export function checkGallery(html: string, assets: ReadonlyMap<string, string>, rules: GalleryRules): GalleryReport` — `assets` maps a dist-relative path such as `assets/index-a.js` to its text; sizes are `gzipSync(Buffer.from(text)).length` (AC2, AC3).
- `tools/gallery-budget.ts`: the script; exports nothing; holds `const GALLERY_RULES: GalleryRules = { initialJs: 910_000, initialCss: 60_000 }` (Build notes 8).
- Make target `gallery-budget` (depends on `gallery-build`), listed under `##@ Quality` in `make help`; `ci` runs it in place of `gallery-build`, and the CI `gallery` job runs it (AC4).
- The ratchet rule (Build notes 7), which T-0438's dependants apply when they change the first load.

## Relies on
- T-0006 — the vitest project named `tools` that runs `tools/*.test.ts` (`{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }` in `vitest.config.ts`).

## Contract
None: build tooling only; no package export, prop, token or CSS variable changes.

## Measurement
- Benchmark: gallery first load, fixture `apps/gallery/dist` from `make gallery-build`. Before figure, recorded 2026-11-29 on the wave 2 build (commit 6206121) by running `make gallery-build`, then `cd apps/gallery/dist/assets && ../../../../bin/node-v26.13.1-*/bin/node -e 'const { gzipSync } = require("node:zlib"); const fs = require("node:fs"); for (const f of fs.readdirSync(".").filter((f) => /\.(js|css)$/.test(f))) console.log(f, gzipSync(fs.readFileSync(f)).length)'` (the same measure the tool uses; `gzip -c` gives slightly different figures, do not use it): one script `index-*.js` 893_030 bytes and one stylesheet `index-*.css` 44_662 bytes; `index.html` loads exactly those two (no modulepreload). Starting budgets by the ratchet rule (Build notes 7): `initialJs: 910_000`, `initialCss: 60_000` — provisional (D-025). Build notes 8 re-measures with `make gallery-budget` and applies the rule to the printed figures.
- Eval gate: None: not a retrieval or agent feature.

## Telemetry
None: a build check emits none.

## Fixtures
Inline strings in `tools/initial-assets.test.ts`: a minimal `index.html` per test and a `Map` of fake asset texts (use repeated text such as `"x".repeat(5000)` so gzip sizes are deterministic; compute expected sizes in the test with `gzipSync`, never hard-code them).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Split from T-0350 on 2026-11-29 (more than six criteria): this leaf takes T-0350's AC1, AC2, AC3 and AC8 (renumbered AC1–AC4) and its two extra tests; T-0438 takes the lazy-chunk and forbidden-marker criteria. Pre-flight against the tree after wave 2 (6206121): the `tools` vitest project exists; `tools/pack-check.ts` has the `gzipSync`, `${status.padEnd(4)} … bytes gzipped`, `error: ${problem}` and `process.exit(1)` pattern; `ROOT` is exported from `tools/lib.ts`; the Makefile `ci:` line contains `gallery-build` and `##@ Quality` ends with `backlog-plan` before `fmt`; `.github/workflows/ci.yml` job `gallery` has `name: make gallery-build` and `run: make gallery-build`. The first-load figures were re-measured after wave 2 (JavaScript grew from 889_987 to 893_030 bytes), which moves the starting `initialJs` from 900_000 to 910_000. The budget figure is provisional (D-025, which blocks nothing).

## Build notes
1. Read `tools/pack-check.ts` (the budget pattern: `gzipSync`, `ok`/`over` lines via `status.padEnd(4)`, `error:` lines, `process.exit(1)`) and `tools/lib.ts` (`ROOT`). Copy that style.
2. `vitest.config.ts`: do not edit it. It already has the `tools` project `{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }` (added by T-0006, done).
3. Write `tools/initial-assets.test.ts` first (`import { gzipSync } from "node:zlib";`, `import { describe, expect, it } from "vitest";`, relative import `./initial-assets.ts`). Then `tools/initial-assets.ts` with these regexes over tags: `/<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/g`, `/<link\b[^>]*\brel="modulepreload"[^>]*\bhref="([^"]+)"/g`, `/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g`. Skip URLs matching `/^https?:/`; strip a leading `./`; scripts are the module script(s) first, then preloads; de-duplicate keeping first appearance. Read capture groups as `match[1] ?? ""` (`noUncheckedIndexedAccess`).
4. `checkGallery`, in this order: (a) no initial script → problem `no initial script found in index.html`; (b) each initial asset absent from `assets` → `index.html references <path> but it was not built` (size 0); (c) JS total vs `initialJs` → line `${status.padEnd(4)} initial JavaScript: ${total} / ${budget} bytes gzipped` (`status` is `ok` or `over`) and, when over, problem `initial JavaScript is ${total} bytes gzipped, over its ${budget}-byte budget`; (d) the same for CSS with the words `initial CSS`. T-0438 appends its two checks after (d).
5. `tools/gallery-budget.ts`: `const DIST = join(ROOT, "apps/gallery/dist")`; read `index.html` and every file in `join(DIST, "assets")` ending `.js` or `.css` into the map under the key `assets/<file name>`; call `checkGallery(html, assets, GALLERY_RULES)`; print each `lines` entry with `console.log`; print each problem as `error: <problem>` with `console.error`; `process.exit(1)` if any problem, else print `gallery-budget: first load is within budget`.
6. `GALLERY_RULES` is `const GALLERY_RULES: GalleryRules = { initialJs: 910_000, initialCss: 60_000 };` (figures from step 8).
7. Ratchet rule (used here and by every later task that changes the first load): take the measured gzip bytes printed by `make gallery-budget`, round up to the next multiple of 10_000, add 10_000. Example: 893_030 → 900_000 → 910_000; an exact multiple such as 890_000 stays 890_000 and becomes 900_000.
8. Run `make gallery-budget`, apply the ratchet rule to the two printed measurements, and write the two results into `GALLERY_RULES` in place of the step 6 figures (on the 6206121 tree the results are `910_000` and `60_000`, the step 6 figures themselves); run `make gallery-budget` again (it must exit 0), and quote both measurements in the report. The `ok`/`over` lines print before any `error:` line, so the measurements are readable even from a failing run.
9. Makefile, under `##@ Quality`, directly after the `backlog-plan` recipe and before `.PHONY: fmt`:
   ```make
   .PHONY: gallery-budget
   gallery-budget: gallery-build ## Fail if the gallery's first load grows past its gzip budget.
   	$(NODE) tools/gallery-budget.ts
   ```
   In the `ci:` prerequisites replace the one name `gallery-build` with `gallery-budget`, in place; leave every other name on that line as it is (other tasks add names there in no fixed order, always as the last name, never anchored on `gallery-build`).
10. `.github/workflows/ci.yml`, job `gallery`: change `name: make gallery-build` to `name: make gallery-budget` and the step `run: make gallery-build` to `run: make gallery-budget` (it builds first, so the artifact upload still finds `apps/gallery/dist`). Do not change pins or other jobs (the Makefile and CI must call the same target).
11. Gates: `make typecheck` (the tools tsconfig includes the new files), `make test`, `make gallery-budget`, and `make lint` (needs an unsandboxed run; when it cannot run, say so in the report and list it as not run).
12. Pitfalls: GNU make 3.81 (no `.ONESHELL`); recipe lines are tabs. `make test FILTER=initial-assets` filters by file name.
