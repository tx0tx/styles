---
id: T-0427
title: Add a multi-size favicon.ico to make brand-assets
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0052
implements: []
depends_on: [T-0423]
awaits: []
lanes: []
touches: [tools/ico.ts, tools/ico.test.ts, tools/brand-assets-build.ts, tools/e2e/brand-assets.e2e.test.ts]
reuses: [T-0423]
profile: ""
relates_to: []
derived_from: "Brand-asset plan item: favicons (decomposed parent T-0052, removed after its split); browsers and Windows still request /favicon.ico"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0423]
---

## Outcome
`make brand-assets` also writes a `favicon.ico` holding the mark at 16, 32 and 48 pixels.

## Out of scope
- BMP-encoded ICO images: every current browser reads PNG-in-ICO; not supported.
- Other icon files: T-0423; social card: T-0424.

## Acceptance criteria
- AC1. Given three images `{ size: 16, png: <20 bytes> }`, `{ size: 32, png: <30 bytes> }`, `{ size: 256, png: <40 bytes> }`, when `ico(images)` runs, then the buffer is 144 bytes; it starts with reserved `0`, type `1`, count `3` (little-endian 16-bit at bytes 0, 2, 4); the three 16-byte directory entries at bytes 6, 22 and 38 have width and height bytes `16`, `32` and `0` (256 is written as `0`), colour count `0`, reserved `0`, planes `1`, bit count `32`, byte lengths `20`, `30`, `40` and offsets `54`, `74`, `104`; and bytes 54 onward are the three PNGs concatenated in order.
- AC2. Given an empty list, or an image of size `0` or `257`, when `ico` is called, then it throws `RangeError("ico: sizes must be 1 to 256 and at least one image is needed")`. Positive control: AC1's input does not throw.
- AC3. Given `buildBrandAssets(dir)`, when it runs, then `favicon.ico` exists, the returned record right after the `icon.svg` record is `{ file: "favicon.ico", label: "Favicon", format: "ICO", bytes: <file size> }`, and the file's directory reports 3 images whose width bytes are 16, 32 and 48, each pointing at a PNG (bytes at its offset start with `0x89 0x50 0x4e 0x47`).

## Cases not decided here
- Duplicate sizes in the input: written as given (ICO allows it); not guarded, no caller passes them.
- Non-integer sizes: not guarded; the only caller passes `FAVICON_SIZES`.

## Tests to write first
Write `tools/ico.test.ts` first (vitest project `tools`, `include: ["tools/*.test.ts"]`; imports `describe`, `expect`, `it` from `"vitest"` and `ico` from `"./ico.ts"`).
- AC1 — "packs PNGs into an icon directory" — `tools/ico.test.ts` with `const fake = (length: number) => Buffer.alloc(length, length);` as the three "PNGs" (`ico` does not decode them) — asserts `length` `144`, `readUInt16LE(0/2/4)` `0`, `1`, `3`, and for entry `i` at `6 + 16 * i`: `buffer[e]` and `buffer[e + 1]` equal `[16, 32, 0][i]`, `buffer[e + 2]` and `buffer[e + 3]` are `0`, `readUInt16LE(e + 4)` `1`, `readUInt16LE(e + 6)` `32`, `readUInt32LE(e + 8)` `[20, 30, 40][i]`, `readUInt32LE(e + 12)` `[54, 74, 104][i]`; and `buffer.subarray(54).equals(Buffer.concat([fake(20), fake(30), fake(40)]))` is `true`, where `const buffer = ico([{ size: 16, png: fake(20) }, { size: 32, png: fake(30) }, { size: 256, png: fake(40) }]);` and `i` runs over `[0, 1, 2]` — fails before: `./ico.ts` does not exist.
- AC2 — "rejects impossible sizes" — same file — asserts `expect(() => ico([])).toThrow(error)`, and the same for `ico([{ size: 0, png: fake(1) }])` and `ico([{ size: 257, png: fake(1) }])`, with `const error = new RangeError("ico: sizes must be 1 to 256 and at least one image is needed");` — fails before: `./ico.ts` does not exist.
- AC3 — "writes a three-size favicon.ico" — a new `it` inside T-0423's `describe("buildBrandAssets")` in `tools/e2e/brand-assets.e2e.test.ts` (vitest `e2e`), placed after the existing `it("empties the output directory first")`. Inside the `it` (not at describe scope: `dir` and `records` are only assigned in `beforeAll`): asserts `records[records.findIndex((record) => record.file === "icon.svg") + 1]` `toEqual` `{ file: "favicon.ico", label: "Favicon", format: "ICO", bytes: statSync(join(dir, "favicon.ico")).size }`; with `const icon = readFileSync(join(dir, "favicon.ico"));`, `icon.readUInt16LE(4)` `toBe(3)`, `[icon[6], icon[22], icon[38]]` `toEqual([16, 32, 48])`, and `for (const e of [6, 22, 38]) expect(icon.readUInt32LE(icon.readUInt32LE(e + 12))).toBe(0x474e5089);` (the PNG signature `89 50 4e 47` read little-endian) — fails before: `favicon.ico` is not written, so `statSync(join(dir, "favicon.ico"))` throws `ENOENT` (and the record after `icon.svg` is `apple-touch-icon.png`). (Indexing from `icon.svg` keeps the test valid after T-0425 prepends the `ZIP` record.) `statSync`, `readFileSync` and `join` are already imported in that file.

## Provides
- `tools/ico.ts`: `export function ico(images: ReadonlyArray<{ size: number; png: Uint8Array }>): Buffer` (AC1, AC2).
- `favicon.ico` in `apps/gallery/brand-assets/` and its `AssetRecord`, directly after the `icon.svg` record (AC3).

## Relies on
- T-0423 — `buildBrandAssets(outDir: string): Promise<AssetRecord[]>`, `AssetRecord`, `rasterise(jobs: readonly RasterJob[], fontCssFile: string): Promise<Buffer[]>`, `FONT_CSS_FILE`, `pngSize`, `exportPalette`, the `AppIcon` and `brand` loaded inside `withSsrModules`, and the e2e `describe` with `dir` and `records`.

## Contract
None: build tooling only.

## Measurement
- Benchmark: None: three small images.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None: `tools/ico.test.ts` uses `fake(length)` buffers (`ico` never decodes them); AC3 uses the real build output.

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: `tools/zip.ts` and `tools/zip.test.ts` (T-0421) for the binary writer and its test; T-0423 for the `buildBrandAssets` step and its e2e tests.
- Pre-flighted 2026-11-29 against the code after wave 3: Build notes 2–3 applied to a scratch copy typecheck under `tools/tsconfig.json`; AC1 and AC2 pass in vitest `tools`; AC3 passes in vitest `e2e` (unsandboxed); `file favicon.ico` prints `MS Windows icon resource - 3 icons, 16x16 with PNG image data, …`.
- Order: this task lands first of the three `buildBrandAssets` steps; T-0424 and then T-0425 depend on it, so this task's change goes into the file exactly as T-0423 left it.

## Build notes
1. Read `tools/brand-assets-build.ts` and `tools/png.ts` (T-0423), `tools/zip.ts` (T-0421, the style of a binary writer).
2. `tools/ico.ts` (no imports; `Buffer` is a Node global): `export function ico(images: ReadonlyArray<{ size: number; png: Uint8Array }>): Buffer`, with module constants `HEADER_BYTES = 6`, `ENTRY_BYTES = 16`, `ICO_TYPE = 1`, `MAX_SIZE = 256`, `PLANES = 1`, `BITS_PER_PIXEL = 32`. First `if (images.length === 0 || images.some(({ size }) => size < 1 || size > MAX_SIZE)) throw new RangeError("ico: sizes must be 1 to 256 and at least one image is needed");`. `const header = Buffer.alloc(HEADER_BYTES + ENTRY_BYTES * images.length);` `header.writeUInt16LE(0, 0); header.writeUInt16LE(ICO_TYPE, 2); header.writeUInt16LE(images.length, 4);` `let offset = header.length;` then `for (const [i, { size, png }] of images.entries()) {` with `const e = HEADER_BYTES + ENTRY_BYTES * i;`: `const dimension = size === MAX_SIZE ? 0 : size;` `header.writeUInt8(dimension, e); header.writeUInt8(dimension, e + 1);` (bytes `e + 2` and `e + 3` stay 0), `header.writeUInt16LE(PLANES, e + 4); header.writeUInt16LE(BITS_PER_PIXEL, e + 6); header.writeUInt32LE(png.length, e + 8); header.writeUInt32LE(offset, e + 12); offset += png.length; }`. Return `Buffer.concat([header, ...images.map((image) => image.png)])`.
3. `tools/brand-assets-build.ts`, as T-0423 left it:
   - Add `import { ico } from "./ico.ts";` after the `./brand-palette.ts` import, and below `export const FONT_CSS_FILE = …;` add `const FAVICON_SIZES = [16, 32, 48] as const;`.
   - Insert this block between the `records.push({ file: "icon.svg", … });` statement and the line `const pngs = await rasterise(` (so the favicons get their own `rasterise` call and their indexes never mix with the app-icon jobs):
   ```ts
   const faviconPngs = await rasterise(
     FAVICON_SIZES.map((size) => ({
       svg: renderToStaticMarkup(
         createElement(AppIcon, { brand, size, palette: exportPalette("light") }),
       ),
       width: size,
       height: size,
     })),
     FONT_CSS_FILE,
   );
   const faviconImages = FAVICON_SIZES.map((size, index) => {
     const png = faviconPngs[index];
     if (!png) throw new Error(`brand-assets: no image for favicon ${size}`);
     const { width, height } = pngSize(png);
     if (width !== size || height !== size)
       throw new Error(`brand-assets: favicon.ico is ${width}×${height}, expected ${size}×${size}`);
     return { size, png };
   });
   const favicon = ico(faviconImages);
   writeFileSync(join(outDir, "favicon.ico"), favicon);
   records.push({ file: "favicon.ico", label: "Favicon", format: "ICO", bytes: favicon.length });
   ```
   `AssetRecord.format` already allows `"ICO"`; change nothing else in the file.
4. Gates: `make typecheck`, `make test FILTER=ico`, `make test`, `make test-e2e FILTER=brand-assets` (Chromium launches only outside the sandbox: run it unsandboxed), `make lint` (unsandboxed). When an unsandboxed run is refused, report AC3 as not run.
5. Check: `file apps/gallery/brand-assets/favicon.ico` after `make brand-assets` (unsandboxed, since it launches Chromium) prints a line containing `MS Windows icon resource - 3 icons`.

## Evidence
- Built by a Haiku builder from this specification, commit b6dbf17, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-react18`: 2414 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make mcp-inspect`: 12 tools over stdio and http. `make examples-check`: 537 snippets, 0 errors. `make gallery-budget`: within budget. `make test-e2e`: 5 passed. `make test-consumers`: 3 built.
- Browser checks were not run: the owner asked to stop browser testing.
