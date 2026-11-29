---
id: T-0425
title: Bundle every brand asset into one zip with an index
kind: feature
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0052
implements: []
depends_on: [T-0421, T-0423]
awaits: []
lanes: []
touches: [tools/brand-assets-build.ts, tools/e2e/brand-assets.e2e.test.ts]
reuses: [T-0421, T-0423]
profile: ""
relates_to: [T-0418]
derived_from: "Brand-asset plan item 'an asset zip' (decomposed parent T-0052, removed after its split); the Downloads page (T-0418) needs an index of what was generated"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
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
All three go inside T-0423's `describe("buildBrandAssets")` in `tools/e2e/brand-assets.e2e.test.ts` (vitest `e2e`), reusing its `dir` and `records`, with `const zipPath = join(dir, "jplimack-brand-assets.zip");` and `const LOGO_FILES = ["primary", "mark", "wordmark"].flatMap((variant) => ["light", "dark"].map((scheme) => `logos/jplimack-${variant}-${scheme}.svg`));`.
- AC1 — "zips every generated file with the logos and a readme" — asserts `execFileSync("unzip", ["-Z1", zipPath], { encoding: "utf8" }).trim().split("\n").sort()` equals `[...records.filter((record) => record.format !== "ZIP").map((record) => record.file), ...LOGO_FILES, "README.txt"].sort()` — fails before: the zip does not exist.
- AC2 — "indexes the files with the zip first" — asserts `JSON.parse(readFileSync(join(dir, "index.json"), "utf8"))` deep-equals `{ brand: "JPlimack", files: records }` and `records[0]` deep-equals `{ file: "jplimack-brand-assets.zip", label: "Every brand file", format: "ZIP", bytes: statSync(zipPath).size }` — fails before: `index.json` does not exist.
- AC3 — "the readme names the brand, its source and every file" — asserts `execFileSync("unzip", ["-p", zipPath, "README.txt"], { encoding: "utf8" }).split("\n")` starts with `["JPlimack brand assets", "", "Generated from packages/styles/src/brand/ by make brand-assets.", ""]`, contains `` `${record.file}: ${record.label}` `` for every non-zip record, and contains `"logos/jplimack-mark-dark.svg: Mark, for dark backgrounds"` (the mark logo's label in `jplimack.ts` is `"Mark"`) — fails before: the zip does not exist.

## Provides
- `apps/gallery/brand-assets/jplimack-brand-assets.zip` and `apps/gallery/brand-assets/index.json` shaped `{ brand: string; files: AssetRecord[] }`, zip record first (AC2) — the contract T-0418 reads.
- `buildBrandAssets` returns `files` in that same order.

## Relies on
- T-0421 — `zip(entries: readonly ZipEntry[]): Buffer` and `ZipEntry { name: string; data: string | Uint8Array }`.
- T-0423 — `buildBrandAssets(outDir: string): Promise<AssetRecord[]>`, `AssetRecord`, `exportPalette(scheme: Scheme): LogoPalette` from `tools/brand-palette.ts`, the output directory, and the e2e `describe` with `dir` and `records`.

## Contract
None for published packages. `index.json`'s shape is a contract between the pipeline and the gallery Downloads page (T-0418), stated in Provides.

## Measurement
- Benchmark: zip under 1 MB (provisional: no evidence yet).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold. Exemplar: T-0423 (`buildBrandAssets` and its e2e tests).

## Build notes
1. Read `tools/brand-assets-build.ts` (T-0423 and whatever later tasks added), `tools/zip.ts` (T-0421), `tools/brand-palette.ts` and `packages/styles/src/brand/jplimack.ts` (the logo labels).
2. As the very last step of `buildBrandAssets`, after every other file has been written and recorded (T-0424's card and T-0427's favicon, in whichever order they land, stay before this step):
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
   `records` here is the array built so far (no zip yet). Imports: `readFileSync` from `node:fs`, `zip` from `./zip.ts`, `exportPalette` from `./brand-palette.ts` (already imported by T-0423).
3. Gates: `make typecheck`, `make test`, `make test-e2e` (unsandboxed), `make lint` (unsandboxed). When an unsandboxed run is refused, report AC1 to AC3 as not run.
4. Check after `make brand-assets`: `unzip -l apps/gallery/brand-assets/jplimack-brand-assets.zip` lists the icons, the social card (once T-0424 has landed), six logo SVGs and `README.txt`; double-clicking the zip in Finder extracts it.
