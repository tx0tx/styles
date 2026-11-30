---
id: T-0425
title: Bundle every brand asset into one zip with an index
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0052
implements: []
depends_on: [T-0421, T-0423, T-0424]
awaits: []
lanes: []
touches: [tools/brand-assets-build.ts, tools/e2e/brand-assets.e2e.test.ts]
reuses: [T-0421, T-0423]
profile: ""
relates_to: [T-0418]
derived_from: "Brand-asset plan item 'an asset zip' (decomposed parent T-0052, removed after its split); the Downloads page (T-0418) needs an index of what was generated"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0421, T-0423]
---

## Outcome
`make brand-assets` ends by writing one zip of every brand file and an `index.json` the brand book reads to list them.

## Out of scope
- Showing the files: T-0418.
- Which icon and image files exist: T-0423, T-0427, T-0424 (this task packs whatever `buildBrandAssets` produced).

## Acceptance criteria
- AC1. Given `buildBrandAssets(dir)`, when it finishes, then `jplimack-brand-assets.zip` (`${brand.name.toLowerCase()}-brand-assets.zip`) exists and `unzip -Z1` lists exactly: every returned record's `file` except the zip itself, plus `logos/jplimack-<variant>-<scheme>.svg` for each of the brand's three logos and both schemes (6 files), plus `README.txt`; `index.json` is not in it.
- AC2. Given the same run, when `index.json` is read, then it equals `{ "brand": "JPlimack", "files": files }` where `files` is the array `buildBrandAssets` returned, and `files[0]` is `{ file: "jplimack-brand-assets.zip", label: "Every brand file", format: "ZIP", bytes: <zip size> }`.
- AC3. Given `README.txt` in the zip, when it is printed with `unzip -p`, then its lines are: `JPlimack brand assets`, an empty line, `Generated from packages/styles/src/brand/ by make brand-assets.`, an empty line, then `<file>: <label>` for each record except the zip in record order, then `logos/jplimack-<variant>-<scheme>.svg: <logo label>, for <scheme> backgrounds` for each logo (brand order) and scheme (`light`, then `dark`).

## Cases not decided here
- Re-running: `buildBrandAssets` empties the directory first (T-0423 AC5), so the zip never contains an old zip or index.
- `index.json` is not itself in the zip (decided here: it is gallery plumbing, not a brand asset; AC1 asserts it).

## Tests to write first
All three are new `it`s at the end of T-0423's `describe("buildBrandAssets")` in `tools/e2e/brand-assets.e2e.test.ts` (vitest `e2e`), after T-0424's social-card tests, reusing its `dir` and `records`. Add `import { execFileSync } from "node:child_process";` as the file's first import, and at describe scope, before the three `it`s:
```ts
const zipPath = () => join(dir, "jplimack-brand-assets.zip");
const LOGO_FILES = ["primary", "mark", "wordmark"].flatMap((variant) =>
  ["light", "dark"].map((scheme) => `logos/jplimack-${variant}-${scheme}.svg`),
);
```
(`zipPath` is a function because `dir` is only assigned in `beforeAll`; `join(dir, …)` at describe scope throws.)
- AC1 — "zips every generated file with the logos and a readme" — asserts `expect(execFileSync("unzip", ["-Z1", zipPath()], { encoding: "utf8" }).trim().split("\n").sort()).toEqual([...records.filter((record) => record.format !== "ZIP").map((record) => record.file), ...LOGO_FILES, "README.txt"].sort())` — fails before: the zip does not exist, so `unzip` exits non-zero and `execFileSync` throws.
- AC2 — "indexes the files with the zip first" — asserts `expect(JSON.parse(readFileSync(join(dir, "index.json"), "utf8"))).toEqual({ brand: "JPlimack", files: records })` and `expect(records[0]).toEqual({ file: "jplimack-brand-assets.zip", label: "Every brand file", format: "ZIP", bytes: statSync(zipPath()).size })` — fails before: `index.json` does not exist, so `readFileSync` throws `ENOENT`.
- AC3 — "the readme names the brand, its source and every file" — with `const lines = execFileSync("unzip", ["-p", zipPath(), "README.txt"], { encoding: "utf8" }).split("\n");` asserts `expect(lines.slice(0, 4)).toEqual(["JPlimack brand assets", "", "Generated from packages/styles/src/brand/ by make brand-assets.", ""])`, `expect(lines).toContain(`${record.file}: ${record.label}`)` for every record whose `format` is not `"ZIP"`, and `expect(lines).toContain("logos/jplimack-mark-dark.svg: Mark, for dark backgrounds")` (the mark logo's label in `jplimack.ts` is `"Mark"`) — fails before: the zip does not exist, so `execFileSync` throws.

## Provides
- `apps/gallery/brand-assets/jplimack-brand-assets.zip` and `apps/gallery/brand-assets/index.json` shaped `{ brand: string; files: AssetRecord[] }`, zip record first (AC2) — the contract T-0418 reads.
- `buildBrandAssets` returns `files` in that same order.

## Relies on
- T-0424 — ordering only: `social-card.png` and its `AssetRecord` (last) are already pushed when this task starts, so the zip step replaces the `return records;` that T-0424 left at the end of the callback, and the card lands in the zip.
- T-0421 — `zip(entries: readonly ZipEntry[]): Buffer` and `ZipEntry { name: string; data: string | Uint8Array }`.
- T-0423 — `buildBrandAssets(outDir: string): Promise<AssetRecord[]>`, `AssetRecord`, `exportPalette(scheme: Scheme): LogoPalette` from `tools/brand-palette.ts`, the output directory, and the e2e `describe` with `dir` and `records`.

## Contract
None for published packages. `index.json`'s shape is a contract between the pipeline and the gallery Downloads page (T-0418), stated in Provides.

## Measurement
- Benchmark: zip under 1 MB, read from its record's `bytes` (the pre-flight build was 64,036 bytes by `ls -l apps/gallery/brand-assets/jplimack-brand-assets.zip`).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: T-0423 (`buildBrandAssets` and its e2e tests).
- Pre-flighted 2026-11-29 against the code after wave 3: Build notes 2 applied to a scratch copy (after T-0427's and T-0424's steps) typecheck under `tools/tsconfig.json`, and AC1–AC3 pass in vitest `e2e` (unsandboxed). The zip held 14 entries and was 64,036 bytes; `index.json` listed 9 records.
- Order: T-0427 and T-0424 land first (edges: this task depends on T-0424, which depends on T-0427), so the zip step is written once, as the last step.

## Build notes
1. Read `tools/brand-assets-build.ts` (T-0423 plus T-0427's favicon and T-0424's card steps), `tools/zip.ts` (T-0421), `tools/brand-palette.ts` and `packages/styles/src/brand/jplimack.ts` (the logo labels).
2. Edits to `tools/brand-assets-build.ts`, as T-0424 left it:
   - Imports: change `import { mkdirSync, rmSync, writeFileSync } from "node:fs";` to `import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";`, and add `import { zip } from "./zip.ts";` after the `./ssr.ts` import. `exportPalette`, `renderToStaticMarkup` and `createElement` are already imported.
   - Replace the final `return records;` inside the `withSsrModules` callback (right after the `social-card.png` record is pushed) with:
   ```ts
   const slug = brand.name.toLowerCase();
   const zipFile = `${slug}-brand-assets.zip`;
   const logoFiles = brand.logos.flatMap((logo) =>
     (["light", "dark"] as const).map((scheme) => ({
       name: `logos/${slug}-${logo.variant}-${scheme}.svg`,
       label: `${logo.label}, for ${scheme} backgrounds`,
       data: renderToStaticMarkup(createElement(logo.Artwork, { palette: exportPalette(scheme) })),
     })),
   );
   const readme = [
     `${brand.name} brand assets`,
     "",
     "Generated from packages/styles/src/brand/ by make brand-assets.",
     "",
     ...records.map((record) => `${record.file}: ${record.label}`),
     ...logoFiles.map((logo) => `${logo.name}: ${logo.label}`),
     "",
   ].join("\n");
   const archive = zip([
     ...records.map((record) => ({ name: record.file, data: readFileSync(join(outDir, record.file)) })),
     ...logoFiles.map(({ name, data }) => ({ name, data })),
     { name: "README.txt", data: readme },
   ]);
   writeFileSync(join(outDir, zipFile), archive);
   const files: AssetRecord[] = [
     { file: zipFile, label: "Every brand file", format: "ZIP", bytes: archive.length },
     ...records,
   ];
   writeFileSync(join(outDir, "index.json"), `${JSON.stringify({ brand: brand.name, files }, null, 2)}\n`);
   return files;
   ```
   `records` here is the array built so far (no zip yet).
3. Gates: `make typecheck`, `make test`, `make test-e2e FILTER=brand-assets` (Chromium launches only outside the sandbox: run it unsandboxed), `make lint` (unsandboxed). When an unsandboxed run is refused, report AC1, AC2 and AC3 as not run.
4. Check after `make brand-assets` (unsandboxed): `unzip -l apps/gallery/brand-assets/jplimack-brand-assets.zip` ends with `14 files` (icon.svg, favicon.ico, four app-icon PNGs, social-card.png, six logo SVGs, README.txt), and `unzip -t` on it prints `No errors detected`.

## Evidence
- Built by a Haiku builder from this specification, commit 074458e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-e2e`: 11 passed (3 new). The zip has 14 entries, 64,036 bytes, under 1 MB.
