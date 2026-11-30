---
id: T-0437
title: Fail the build when the gallery's first load grows past its gzip budget
kind: chore
state: done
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
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0006, T-0320, T-0423]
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
- T-0320 — the Make target `agent-verify-check` in the `##@ Quality` section and on the `ci:` line, and its CI matrix entry: this task inserts before `.PHONY: fmt`, which now follows that recipe, and edits the same `ci:` line.
- T-0423 — the Makefile target `brand-assets: build playwright-install`, the other wave-3 Makefile edit this task's Makefile change is made on top of.
- T-0006 — the vitest project named `tools` that runs `tools/*.test.ts` (`{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }` in `vitest.config.ts`).

## Contract
None: build tooling only; no package export, prop, token or CSS variable changes.

## Measurement
- Benchmark: gallery first load, fixture `apps/gallery/dist` from `make gallery-build`. Before figure, re-recorded 2026-11-29 on the wave 3 build (commit a35c1f2): one script `index-*.js` 893_764 bytes and one stylesheet `index-*.css` 44_353 bytes, and `index.html` loads exactly those two plus one inline `<script>` without `type="module"` (the theme script, not counted). The earlier wave 2 figure was recorded on 6206121 by running `make gallery-build`, then `cd apps/gallery/dist/assets && ../../../../bin/node-v26.13.1-*/bin/node -e 'const { gzipSync } = require("node:zlib"); const fs = require("node:fs"); for (const f of fs.readdirSync(".").filter((f) => /\.(js|css)$/.test(f))) console.log(f, gzipSync(fs.readFileSync(f)).length)'` (the same measure the tool uses; `gzip -c` gives slightly different figures, do not use it): one script `index-*.js` 893_030 bytes and one stylesheet `index-*.css` 44_662 bytes; `index.html` loads exactly those two (no modulepreload). Starting budgets by the ratchet rule (Build notes 7): `initialJs: 910_000`, `initialCss: 60_000` — provisional (D-025). Build notes 8 re-measures with `make gallery-budget` and applies the rule to the printed figures.
- Eval gate: None: not a retrieval or agent feature.

## Telemetry
None: a build check emits none.

## Fixtures
Inline strings in `tools/initial-assets.test.ts`: a minimal `index.html` per test and a `Map` of fake asset texts (use repeated text such as `"x".repeat(5000)` so gzip sizes are deterministic; compute expected sizes in the test with `gzipSync`, never hard-code them).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Split from T-0350 on 2026-11-29 (more than six criteria): this leaf takes T-0350's AC1, AC2, AC3 and AC8 (renumbered AC1–AC4) and its two extra tests; T-0438 takes the lazy-chunk and forbidden-marker criteria. Pre-flight against the tree after wave 2 (6206121): the `tools` vitest project exists; `tools/pack-check.ts` has the `gzipSync`, `${status.padEnd(4)} … bytes gzipped`, `error: ${problem}` and `process.exit(1)` pattern; `ROOT` is exported from `tools/lib.ts`; the Makefile `ci:` line contains `gallery-build` and `##@ Quality` ends with `backlog-plan` before `fmt`; `.github/workflows/ci.yml` job `gallery` has `name: make gallery-build` and `run: make gallery-build`. The first-load figures were re-measured after wave 2 (JavaScript grew from 889_987 to 893_030 bytes), which moves the starting `initialJs` from 900_000 to 910_000. The budget figure is provisional (D-025, which blocks nothing).

Pre-flighted again 2026-11-29 against main after wave 3 (a35c1f2) on a scratch copy. Wave 3 (T-0320) put `agent-verify` and `agent-verify-check` between `backlog-plan` and `.PHONY: fmt`, so the Makefile anchor is now "directly before `.PHONY: fmt`". The `ci:` line still contains `gallery-build` once; the CI `gallery` job still has `name: make gallery-build` and the step `- run: make gallery-build`. The three files in Build notes 3–5 were applied verbatim: `make test FILTER=initial-assets` 6 passed, `tsc -p tools/tsconfig.json` clean, Biome clean, `make gallery-budget` printed `ok   initial JavaScript: 893764 / 910000 bytes gzipped`, `ok   initial CSS: 44353 / 60000 bytes gzipped` and `gallery-budget: first load is within budget`; with `initialJs: 1` it exited 2 with `error: initial JavaScript is 893764 bytes gzipped, over its 1-byte budget` on stderr. With T-0302, T-0305 and T-0314 also applied the JavaScript measured 899_682, still inside 910_000. Executor: haiku (every file is written out).

## Build notes
1. Read `tools/pack-check.ts` (the budget pattern: `gzipSync`, `ok`/`over` lines via `status.padEnd(4)`, `error:` lines, `process.exit(1)`) and `tools/lib.ts` (`ROOT`). Copy that style.
2. `vitest.config.ts`: do not edit it. It already has the `tools` project `{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }` (added by T-0006, done).
3. Write `tools/initial-assets.test.ts` first, exactly (Biome-formatted as written):
   ```ts
   import { gzipSync } from "node:zlib";
   import { describe, expect, it } from "vitest";
   import { checkGallery, initialAssets } from "./initial-assets.ts";

   const gz = (text: string) => gzipSync(Buffer.from(text)).length;

   const HTML = [
     '<script type="module" crossorigin src="./assets/index-a.js"></script>',
     '<link rel="modulepreload" crossorigin href="./assets/x.js">',
     '<link rel="modulepreload" crossorigin href="./assets/x.js">',
     '<link rel="modulepreload" crossorigin href="./assets/y.js">',
     '<link rel="stylesheet" href="https://fonts.example/a.css">',
     '<link rel="stylesheet" crossorigin href="./assets/index-b.css">',
   ].join("\n");

   const ASSETS = new Map([
     ["assets/index-a.js", "a".repeat(5000)],
     ["assets/x.js", "x".repeat(4000)],
     ["assets/y.js", "y".repeat(3000)],
     ["assets/index-b.css", "b".repeat(2000)],
   ]);
   const js = gz("a".repeat(5000)) + gz("x".repeat(4000)) + gz("y".repeat(3000));
   const css = gz("b".repeat(2000));

   describe("initialAssets", () => {
     it("lists the entry script, preloaded chunks and stylesheets in order", () => {
       expect(initialAssets(HTML)).toEqual({
         scripts: ["assets/index-a.js", "assets/x.js", "assets/y.js"],
         stylesheets: ["assets/index-b.css"],
       });
     });
   });

   describe("checkGallery", () => {
     it("reports initial JavaScript over budget", () => {
       const report = checkGallery(HTML, ASSETS, { initialJs: js - 1, initialCss: css });
       expect(report.problems).toEqual([
         `initial JavaScript is ${js} bytes gzipped, over its ${js - 1}-byte budget`,
       ]);
     });

     it("passes when both totals are within budget", () => {
       const report = checkGallery(HTML, ASSETS, { initialJs: js, initialCss: css });
       expect(report.problems).toEqual([]);
     });

     it("reports initial CSS over budget", () => {
       const report = checkGallery(HTML, ASSETS, { initialJs: js, initialCss: css - 1 });
       expect(report.problems).toEqual([
         `initial CSS is ${css} bytes gzipped, over its ${css - 1}-byte budget`,
       ]);
     });

     it("reports a build with no entry script", () => {
       const report = checkGallery('<link rel="stylesheet" href="./assets/index-b.css">', ASSETS, {
         initialJs: js,
         initialCss: css,
       });
       expect(report.problems).toContain("no initial script found in index.html");
     });

     it("reports an initial asset that was not built", () => {
       const assets = new Map(ASSETS);
       assets.delete("assets/x.js");
       const report = checkGallery(HTML, assets, { initialJs: js, initialCss: css });
       expect(report.problems).toContain("index.html references assets/x.js but it was not built");
     });
   });
   ```
4. `tools/initial-assets.ts`, exactly. `checkGallery` reports, in this order: (a) no initial script; (b) each initial asset absent from `assets` (counted as 0 bytes); (c) JavaScript over budget; (d) CSS over budget. T-0438 appends its two checks after the budget loop.
   ```ts
   /**
    * Finds the JavaScript and CSS a built gallery loads before its first render, and checks their
    * gzipped size against a budget.
    */
   import { gzipSync } from "node:zlib";

   export interface InitialAssets {
     scripts: string[];
     stylesheets: string[];
   }

   export interface GalleryRules {
     initialJs: number;
     initialCss: number;
   }

   export interface GalleryReport {
     lines: string[];
     problems: string[];
   }

   const MODULE_SCRIPT = /<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/g;
   const MODULE_PRELOAD = /<link\b[^>]*\brel="modulepreload"[^>]*\bhref="([^"]+)"/g;
   const STYLESHEET = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g;
   const REMOTE = /^https?:/;

   function localUrls(html: string, patterns: readonly RegExp[]): string[] {
     const urls: string[] = [];
     for (const pattern of patterns) {
       for (const match of html.matchAll(pattern)) {
         const url = match[1] ?? "";
         if (url === "" || REMOTE.test(url)) continue;
         const path = url.replace(/^\.\//, "");
         if (!urls.includes(path)) urls.push(path);
       }
     }
     return urls;
   }

   /** The module scripts, then the preloaded chunks, then the stylesheets that `index.html` loads. */
   export function initialAssets(html: string): InitialAssets {
     return {
       scripts: localUrls(html, [MODULE_SCRIPT, MODULE_PRELOAD]),
       stylesheets: localUrls(html, [STYLESHEET]),
     };
   }

   export function checkGallery(
     html: string,
     assets: ReadonlyMap<string, string>,
     rules: GalleryRules,
   ): GalleryReport {
     const { scripts, stylesheets } = initialAssets(html);
     const lines: string[] = [];
     const problems: string[] = [];
     if (scripts.length === 0) problems.push("no initial script found in index.html");
     const sizeOf = (path: string): number => {
       const text = assets.get(path);
       if (text === undefined) {
         problems.push(`index.html references ${path} but it was not built`);
         return 0;
       }
       return gzipSync(Buffer.from(text)).length;
     };
     const jsTotal = scripts.reduce((sum, path) => sum + sizeOf(path), 0);
     const cssTotal = stylesheets.reduce((sum, path) => sum + sizeOf(path), 0);
     for (const [label, total, budget] of [
       ["initial JavaScript", jsTotal, rules.initialJs],
       ["initial CSS", cssTotal, rules.initialCss],
     ] as const) {
       const status = total > budget ? "over" : "ok";
       lines.push(`${status.padEnd(4)} ${label}: ${total} / ${budget} bytes gzipped`);
       if (total > budget)
         problems.push(`${label} is ${total} bytes gzipped, over its ${budget}-byte budget`);
     }
     return { lines, problems };
   }
   ```
5. `tools/gallery-budget.ts`, exactly:
   ```ts
   /**
    * Fails when the JavaScript or CSS the built gallery loads before its first render grows past
    * its gzip budget. Run by `make gallery-budget` after `make gallery-build`.
    */
   import { readdirSync, readFileSync } from "node:fs";
   import { join } from "node:path";
   import { checkGallery, type GalleryRules } from "./initial-assets.ts";
   import { ROOT } from "./lib.ts";

   /** Budgets in gzip bytes, set by the ratchet rule from the measured first load (D-025). */
   const GALLERY_RULES: GalleryRules = { initialJs: 910_000, initialCss: 60_000 };

   const DIST = join(ROOT, "apps/gallery/dist");
   const html = readFileSync(join(DIST, "index.html"), "utf8");
   const assets = new Map<string, string>();
   for (const file of readdirSync(join(DIST, "assets"))) {
     if (file.endsWith(".js") || file.endsWith(".css"))
       assets.set(`assets/${file}`, readFileSync(join(DIST, "assets", file), "utf8"));
   }
   const report = checkGallery(html, assets, GALLERY_RULES);
   for (const line of report.lines) console.log(line);
   for (const problem of report.problems) console.error(`error: ${problem}`);
   if (report.problems.length > 0) process.exit(1);
   console.log("gallery-budget: first load is within budget");
   ```
6. The `GALLERY_RULES` figures in step 5 are the ratchet results for the a35c1f2 tree; step 8 re-measures and replaces them.
7. Ratchet rule (used here and by every later task that changes the first load): take the measured gzip bytes printed by `make gallery-budget`, round up to the next multiple of 10_000, add 10_000. Example: 893_030 → 900_000 → 910_000; an exact multiple such as 890_000 stays 890_000 and becomes 900_000.
8. Run `make gallery-budget`, apply the ratchet rule to the two printed measurements, and write the two results into `GALLERY_RULES` in place of the step 5 figures (on the a35c1f2 tree the measurements are 893_764 and 44_353 and the results are `910_000` and `60_000`, the step 5 figures themselves); run `make gallery-budget` again (it must exit 0), and quote both measurements in the report. The `ok`/`over` lines print before any `error:` line, so the measurements are readable even from a failing run.
9. Makefile, in the `##@ Quality` section, directly before the line `.PHONY: fmt` (today that is after T-0320's `agent-verify-check` recipe; other tasks also insert before `.PHONY: fmt`, so keep a blank line after the new recipe):
   ```make
   .PHONY: gallery-budget
   gallery-budget: gallery-build ## Fail if the gallery's first load grows past its gzip budget.
   	$(NODE) tools/gallery-budget.ts
   ```
   In the `ci:` prerequisites replace the one name `gallery-build` with `gallery-budget`, in place; leave every other name on that line as it is (other tasks add names there in no fixed order, always as the last name, never anchored on `gallery-build`).
10. `.github/workflows/ci.yml`, job `gallery`: change `name: make gallery-build` to `name: make gallery-budget` and the step `run: make gallery-build` to `run: make gallery-budget` (it builds first, so the artifact upload still finds `apps/gallery/dist`). Do not change pins or other jobs (the Makefile and CI must call the same target).
11. Gates, in order: `make fmt` (unsandboxed), `make typecheck` (the tools tsconfig includes the new files), `make test FILTER=initial-assets`, `make test`, `make gallery-budget`, `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run.
12. Pitfalls: GNU make 3.81 (no `.ONESHELL`); recipe lines are tabs. `make test FILTER=initial-assets` filters by file name.

## Evidence
- Built by a Haiku builder from this specification, commit b6dbf17, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-react18`: 2414 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make mcp-inspect`: 12 tools over stdio and http. `make examples-check`: 537 snippets, 0 errors. `make gallery-budget`: within budget. `make test-e2e`: 5 passed. `make test-consumers`: 3 built.
- Browser checks were not run: the owner asked to stop browser testing.
