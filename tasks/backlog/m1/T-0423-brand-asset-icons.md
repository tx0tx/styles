---
id: T-0423
title: Render the brand's app icons with make brand-assets
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0052
implements: []
depends_on: [T-0420, T-0421, T-0422]
awaits: []
lanes: []
touches: [tools/ssr.ts, tools/brand.ts, tools/brand-palette.ts, tools/png.ts, tools/png.test.ts, tools/rasterise.ts, tools/brand-assets-build.ts, tools/brand-assets.ts, tools/e2e/brand-assets.e2e.test.ts, Makefile, .gitignore]
reuses: [T-0420, T-0422]
profile: ""
relates_to: []
derived_from: "Brand-asset plan item 'a make target that generates favicons, app icons … from the brand config' (decomposed parent T-0052, removed after its split); tooling: render SVG through the existing Vite SSR approach in tools/brand.ts, rasterise with Playwright Chromium (no new dependency beyond T-0420's)"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
`make brand-assets` turns the brand config into a favicon SVG and correctly sized PNG app icons in `apps/gallery/brand-assets/`.

## Out of scope
- `favicon.ico`: T-0427. Social card PNG: T-0424. Zip and `index.json`: T-0425.
- Generating assets for a consumer's brand (a CLI command): not planned in this epic; the pipeline reads the library brand `jplimack`.
- Serving the files in the gallery: T-0418.

## Acceptance criteria
- AC1. Given `tools/brand.ts` rewritten to load modules through `withSsrModules` from `tools/ssr.ts`, when `make generate` runs, then `packages/styles/brand.generated.json` is byte-identical to the copy saved before the change (`cmp`), and `tools/brand.ts` no longer imports `vite`.
- AC2. Given an empty temp directory, when `buildBrandAssets(dir)` runs, then it writes `icon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, and returns `AssetRecord`s for them in that order whose `bytes` equal each file's size and whose PNG `width`/`height` equal 180, 192, 512 and 512 as read by `pngSize`.
- AC3. Given the written PNGs, when their (0, 0) pixel is read in Chromium, then `apple-touch-icon.png` and `icon-maskable-512.png` are opaque paper (`exportTemplatePalette("light").paper`, ±1 per channel, alpha 255) and `icon-192.png` has alpha 0.
- AC4. Given bytes that are not a PNG (`Buffer.from("not a png")`, or the 8-byte signature alone), when `pngSize` is called, then it throws `Error("not a PNG")`. Positive control: a hand-built 24-byte PNG header with width 3 and height 2 returns `{ width: 3, height: 2 }`.
- AC5. Given a file `stale.txt` in the output directory, when `buildBrandAssets` runs, then `stale.txt` is gone and the five files exist; and `make brand-assets` writes the five files into `apps/gallery/brand-assets/`, which git ignores (`git check-ignore -q apps/gallery/brand-assets/icon.svg` exits 0).

## Cases not decided here
- A brand without a `mark` logo: `AppIcon` throws (T-0422 AC5) and `make brand-assets` fails with that message; decided here — the library brand always has one.
- Fonts: icons contain no text; the rasteriser still loads `packages/styles/dist/fonts/inter-tight.css` for T-0424's card (the reason `brand-assets` and `test-e2e` depend on `build`).

## Tests to write first
- AC4 — "reads PNG dimensions and rejects other bytes" — `tools/png.test.ts` (vitest project `tools`, owned by T-0006 and reached through T-0421) — asserts `() => pngSize(Buffer.from("not a png"))` and `() => pngSize(PNG_SIGNATURE)` throw `"not a PNG"`, and `pngSize(header)` equals `{ width: 3, height: 2 }` where `header = Buffer.concat([PNG_SIGNATURE, Buffer.from([0, 0, 0, 13]), Buffer.from("IHDR"), Buffer.from([0, 0, 0, 3, 0, 0, 0, 2])])` and `PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])` — fails before: `./png.ts` does not exist. Write this first: it is pure and fast.
- AC2 — "writes every app icon at its size" — `tools/e2e/brand-assets.e2e.test.ts` (vitest project `e2e`, `make test-e2e`, from T-0420) — with `const APP_ICON_FILES: readonly string[] = ["icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];` asserts `records.filter((record) => APP_ICON_FILES.includes(record.file)).map((record) => record.file)` equals `APP_ICON_FILES` (filtered, so T-0424, T-0425 and T-0427 can add records without breaking it), each such record's `bytes` equals `statSync(join(dir, record.file)).size`, and `pngSize(readFileSync(join(dir, file)))` is `{ width: 180, height: 180 }`, `{ width: 192, height: 192 }`, `{ width: 512, height: 512 }`, `{ width: 512, height: 512 }` for the four PNGs in order — fails before: `../brand-assets-build.ts` does not exist.
- AC3 — "fills touch and maskable icons, leaves others transparent" — same file — `readPixels(readFileSync(join(dir, "apple-touch-icon.png")), 0, 0, 1, 1)` and the same for `icon-maskable-512.png` give R, G, B each within 1 of the paper hex's channels and alpha `255`; for `icon-192.png` alpha is `0` — fails before: `../brand-assets-build.ts` does not exist.
- AC5 — "empties the output directory first" — same file — asserts `existsSync(join(dir, "stale.txt"))` is `false` (the `beforeAll` wrote it before building) and `existsSync(join(dir, file))` is `true` for each of `APP_ICON_FILES` — fails before: `../brand-assets-build.ts` does not exist. The make half is a command check in the report: `make brand-assets && ls apps/gallery/brand-assets && git check-ignore -q apps/gallery/brand-assets/icon.svg && echo ignored` prints the five names and `ignored` (fails before: no `brand-assets` target).
- AC1 — command check in the report: before editing, `cp packages/styles/brand.generated.json "$TMPDIR/brand.before.json"`; after, `make generate && cmp packages/styles/brand.generated.json "$TMPDIR/brand.before.json"` exits 0, and `grep -c 'from "vite"' tools/brand.ts` prints `0` (it prints `1` before the change). The `cmp` half is a regression guard; the `grep` half fails before.

## Provides
- `tools/ssr.ts`: `export async function withSsrModules<T>(use: (load: (file: string) => Promise<Record<string, unknown>>) => Promise<T>): Promise<T>` — starts the same throwaway Vite SSR server `tools/brand.ts` uses today and closes it in a `finally` once `use` settles (AC1: `make generate` exits instead of hanging on an open server).
- `tools/brand-palette.ts`: `export function exportPalette(scheme: Scheme): LogoPalette` (moved from `tools/brand.ts`) and `export function exportTemplatePalette(scheme: Scheme): TemplatePalette` (adds `paper` = `bg`, `muted` = `fg-muted`, `line` = `border`, all via `oklchToHex(resolveSemantic(...))`).
- `tools/png.ts`: `export function pngSize(png: Uint8Array): { width: number; height: number }` (throws `Error("not a PNG")`, AC4).
- `tools/rasterise.ts`: `export interface RasterJob { svg: string; width: number; height: number }` and `export async function rasterise(jobs: readonly RasterJob[], fontCssFile: string): Promise<Buffer[]>` — one Chromium per call, device scale 1, transparent background, every declared font face loaded before each screenshot; returns one PNG per job, in job order.
- `tools/brand-assets-build.ts`: `export interface AssetRecord { file: string; label: string; format: "SVG" | "PNG" | "ICO" | "ZIP"; width?: number; height?: number; bytes: number }`, `export const BRAND_ASSETS_DIR: string` (= `join(ROOT, "apps/gallery/brand-assets")`), `export const FONT_CSS_FILE: string` (= `join(STYLES_DIR, "dist/fonts/inter-tight.css")`), and `export async function buildBrandAssets(outDir: string): Promise<AssetRecord[]>` — empties `outDir` first (AC5), checks every PNG with `pngSize` and throws `Error("brand-assets: <file> is <w>×<h>, expected <W>×<H>")` on a mismatch.
- `tools/e2e/brand-assets.e2e.test.ts`: one `describe("buildBrandAssets")` whose `beforeAll` builds once into `dir` (with `stale.txt` written first) and keeps `records`; a module-level `readPixels(png: Buffer, x: number, y: number, width: number, height: number): Promise<number[]>` (RGBA bytes, row-major) using a `browser` launched in the same `beforeAll`. T-0424, T-0425 and T-0427 add `it` blocks inside this `describe` and reuse `dir`, `records` and `readPixels`.
- `tools/brand-assets.ts` (entry) and Makefile target `brand-assets: build playwright-install`.
- `.gitignore` line `apps/gallery/brand-assets/`.

## Relies on
- T-0420 — `@playwright/test` (`chromium`, type `Browser`), `make playwright-install`, `PLAYWRIGHT_BROWSERS_PATH`, and the `e2e` vitest project for `tools/e2e/**/*.e2e.test.ts` with its 60 s `hookTimeout`.
- T-0421 — the `tools` vitest project (`tools/*.test.ts`), owned by T-0006 and reached through T-0421 (which depends on T-0006); this task does not edit `vitest.config.ts`.
- T-0422 — `AppIcon`, `ICON_PADDING`, `TemplatePalette` from `packages/styles/src/brand/templates.tsx`.

## Contract
None for published packages. Makefile gains `brand-assets`; `.gitignore` gains the output directory.

## Measurement
- Benchmark: `make brand-assets` (after `build`) under 20 s locally, browser already installed (provisional: no evidence yet).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None: the brand is `packages/styles/src/brand/jplimack.ts`; the PNG header for AC4 is built inline.

## Readiness
All Definition of Ready items hold. Exemplar: `tools/brand.ts` (Vite SSR loading of brand modules); first task of the asset pipeline, which T-0424, T-0425 and T-0427 extend.

## Build notes
1. Read `tools/brand.ts` (whole file: the Vite SSR loader, `exportPalette`), `tools/lib.ts` (`ROOT`, `SRC_DIR`, `STYLES_DIR`, `fail`), `packages/styles/src/brand/templates.tsx` (T-0422), `packages/styles/src/theme/resolve.ts` and `color.ts`, `Makefile` (`##@ Build`). Before editing anything, run `cp packages/styles/brand.generated.json "$TMPDIR/brand.before.json"` (AC1's before copy).
2. `tools/ssr.ts`: move the `createServer({ configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } })` block from `tools/brand.ts` into `withSsrModules`: `const vite = await createServer(...); try { return await use((file) => vite.ssrLoadModule(file)); } finally { await vite.close(); }`. Keep the existing comment ("The brand module contains JSX, which Node cannot strip on its own; Vite loads it.").
3. `tools/brand-palette.ts`: move `exportPalette` there unchanged and add
   ```ts
   export function exportTemplatePalette(scheme: Scheme): TemplatePalette {
     return {
       ...exportPalette(scheme),
       paper: oklchToHex(resolveSemantic("bg", scheme)),
       muted: oklchToHex(resolveSemantic("fg-muted", scheme)),
       line: oklchToHex(resolveSemantic("border", scheme)),
     };
   }
   ```
   with `import type { TemplatePalette } from "../packages/styles/src/brand/templates.tsx";`. `tools/brand.ts` becomes: `const brand = await withSsrModules(async (load) => ((await load(join(SRC_DIR, "brand/jplimack.ts"))) as { jplimack: Brand }).jplimack);` followed by the unchanged `data`/`writeFileSync`/`console.log` lines, importing `exportPalette` from `./brand-palette.ts`. Run `make generate` and the AC1 `cmp`.
4. `tools/png.ts`: constants `PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]`, `WIDTH_OFFSET = 16`, `HEIGHT_OFFSET = 20`, `HEADER_BYTES = 24`. Throw `new Error("not a PNG")` when `png.length < HEADER_BYTES` or any of the first 8 bytes differs from the signature; otherwise `const view = new DataView(png.buffer, png.byteOffset, png.byteLength);` and return `{ width: view.getUint32(WIDTH_OFFSET), height: view.getUint32(HEIGHT_OFFSET) }` (big-endian is `DataView`'s default). The `byteOffset` matters: Node's small `Buffer`s share one pooled `ArrayBuffer`.
5. `tools/rasterise.ts`: `const browser = await chromium.launch(); const dir = mkdtempSync(join(tmpdir(), "jp-raster-"));` then in `try`: one `const page = await browser.newPage({ deviceScaleFactor: 1 });`; for each job (index `i`): `await page.setViewportSize({ width: job.width, height: job.height });` write `` `<!doctype html><html><head><link rel="stylesheet" href="${pathToFileURL(fontCssFile).href}"><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${job.svg}</body></html>` `` to `join(dir, `${i}.html`)`, `await page.goto(pathToFileURL(file).href);`, `await page.evaluate(() => Promise.all([...document.fonts].map((face) => face.load())).then(() => undefined));` (loads every declared face up front, so text in T-0424's card never falls back), then push `await page.locator("svg").first().screenshot({ omitBackground: true, type: "png" })`. In `finally`: `await browser.close(); rmSync(dir, { recursive: true, force: true });`. The SVG is our own `renderToStaticMarkup` output, never user input.
6. `tools/brand-assets-build.ts`: `rmSync(outDir, { recursive: true, force: true }); mkdirSync(outDir, { recursive: true });` first. Then, inside `withSsrModules(async (load) => { ... })`, load the brand and templates:
   ```ts
   const { jplimack: brand } = (await load(join(SRC_DIR, "brand/jplimack.ts"))) as { jplimack: Brand };
   const { AppIcon, ICON_PADDING } = (await load(
     join(SRC_DIR, "brand/templates.tsx"),
   )) as typeof import("../packages/styles/src/brand/templates.tsx");
   const ICONS = [
     { file: "apple-touch-icon.png", label: "Apple touch icon", size: 180, padding: ICON_PADDING.touch, filled: true },
     { file: "icon-192.png", label: "App icon", size: 192, padding: 0, filled: false },
     { file: "icon-512.png", label: "App icon, large", size: 512, padding: 0, filled: false },
     { file: "icon-maskable-512.png", label: "Maskable app icon", size: 512, padding: ICON_PADDING.maskable, filled: true },
   ];
   ```
   (`ICONS` lives inside the callback because `ICON_PADDING` is only available after the load.) Find the mark: `const mark = brand.logos.find((logo) => logo.variant === "mark"); if (!mark) throw new Error(`brand "${brand.name}" has no "mark" logo`);`. Write `icon.svg` = `renderToStaticMarkup(createElement(mark.Artwork, { palette: exportPalette("light") }))` and push `{ file: "icon.svg", label: "Favicon (SVG)", format: "SVG", bytes: Buffer.byteLength(svg) }` first. Then `const pngs = await rasterise(ICONS.map((icon) => ({ svg: renderToStaticMarkup(createElement(AppIcon, { brand, size: icon.size, padding: icon.padding, palette: exportPalette("light"), ...(icon.filled ? { background: exportTemplatePalette("light").paper } : {}) })), width: icon.size, height: icon.size })), FONT_CSS_FILE);`. For each icon at index `i`: `const png = pngs[i]; if (!png) throw new Error(`brand-assets: no image for ${icon.file}`);` check `pngSize(png)` against `icon.size` (the mismatch error from Provides), `writeFileSync(join(outDir, icon.file), png)`, push `{ file: icon.file, label: icon.label, format: "PNG", width: icon.size, height: icon.size, bytes: png.length }`. Return the records.
7. `tools/brand-assets.ts`: `const records = await buildBrandAssets(BRAND_ASSETS_DIR); console.log(`brand-assets: ${records.length} files in apps/gallery/brand-assets`);`.
8. Makefile `##@ Build`, after `build`:
   ```make
   .PHONY: brand-assets
   brand-assets: build playwright-install ## Render favicons, app icons and social images into apps/gallery/brand-assets/.
   	$(NODE) tools/brand-assets.ts
   ```
   `.gitignore`: add `apps/gallery/brand-assets/` on the line after `dist/`.
9. e2e test file `tools/e2e/brand-assets.e2e.test.ts`:
   ```ts
   let browser: Browser;
   let dir: string;
   let records: AssetRecord[];

   async function readPixels(png: Buffer, x: number, y: number, width: number, height: number): Promise<number[]> {
     const page = await browser.newPage();
     try {
       return await page.evaluate(
         async ({ dataUrl, x, y, width, height }) => {
           const image = new Image();
           image.src = dataUrl;
           await image.decode();
           const canvas = new OffscreenCanvas(image.width, image.height);
           const context = canvas.getContext("2d");
           if (!context) throw new Error("no 2d context");
           context.drawImage(image, 0, 0);
           return Array.from(context.getImageData(x, y, width, height).data);
         },
         { dataUrl: `data:image/png;base64,${png.toString("base64")}`, x, y, width, height },
       );
     } finally {
       await page.close();
     }
   }

   describe("buildBrandAssets", () => {
     beforeAll(async () => {
       browser = await chromium.launch();
       dir = mkdtempSync(join(tmpdir(), "jp-brand-assets-"));
       writeFileSync(join(dir, "stale.txt"), "old");
       records = await buildBrandAssets(dir);
     });
     afterAll(async () => {
       await browser.close();
       rmSync(dir, { recursive: true, force: true });
     });
   });
   ```
   The three `it` blocks (AC2, AC3, AC5), with the assertions in Tests to write first, go inside this `describe` after `afterAll`. Imports: `type Browser, chromium` from `@playwright/test`; `existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync` from `node:fs`; `tmpdir` from `node:os`; `join` from `node:path`; `afterAll, beforeAll, describe, expect, it` from `vitest`; `exportTemplatePalette` from `../brand-palette.ts`; `type AssetRecord, buildBrandAssets` from `../brand-assets-build.ts`; `pngSize` from `../png.ts`.
   The paper hex comes from `exportTemplatePalette("light").paper`; parse it with `Number.parseInt(hex.slice(1, 3), 16)` and so on for G and B. Rendering the colour through Chromium can shift a channel by 1, hence ±1.
10. Gates: `make typecheck`, `make test`, AC1's `cmp`, `make test-e2e` (unsandboxed), `make brand-assets` (unsandboxed), `make lint` (unsandboxed). When an unsandboxed run is refused, report AC2, AC3 and AC5 as not run.
11. Visual check: open `apps/gallery/brand-assets/icon-512.png` and `icon-maskable-512.png` in an image viewer (Preview on macOS): the mark is centred and sharp, the maskable icon's mark sits well inside the edges on a paper background, and the transparent icon has no fringe around its rounded corners.
