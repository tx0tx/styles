---
id: T-0418
title: Add the brand book's Downloads page
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0351, T-0405, T-0410, T-0416, T-0423, T-0425]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/downloads-page.tsx, apps/gallery/src/pages/brand/downloads-page.test.tsx, apps/gallery/src/pages/brand/generated-assets.ts, apps/gallery/src/site-map.ts, apps/gallery/src/pages/brand-routes.ts, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/app.test.tsx, apps/gallery/src/app-nav.test.tsx, apps/gallery/src/pages/brand-pages.tsx, apps/gallery/src/logo-svg.ts, apps/gallery/src/theme-state.tsx, Makefile]
reuses: [T-0405, T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Downloads; files from T-0052's pipeline (apps/gallery/brand-assets/, T-0423 to T-0425)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0351, T-0405, T-0410, T-0423, T-0425]
---

## Outcome
Anyone can download every brand file (logos, favicons, app icons, social card and one zip of everything) from one page of the brand book.

## Out of scope
- Producing the files: T-0423, T-0424, T-0425.
- A PDF of the brand book: T-0426 adds a link here.
- Hosting the files outside the gallery (CDN, package exports): not planned.
- Clicking the links in a browser: not planned (the owner stopped manual browser checks on 2026-11-30); AC5 checks the built files and chunk instead.

## Acceptance criteria
- AC1. Given `BRAND_PAGES` and `BRAND_ROUTES`, when they are read, then `{ path: "/brand/downloads", label: "Downloads", description: "Logos, icons, the social card and one zip of everything." }` is the last brand entry, after "Applications", has a loader, the harness renders it with one h1 and no axe violations, the sidebar lists "Downloads" after "Applications", and `#/brand/downloads` shows the heading "Downloads".
- AC2. Given the page with `jplimack`, when the `downloads-logos` section renders, then it holds one `a.jp-asset-download` per logo and scheme (6 for jplimack) with `download="jplimack-<variant>-<scheme>.svg"` and an `href` starting `data:image/svg+xml`.
- AC3. Given `BrandDownloadsPage` with `assets = { brand: "JPlimack", files: [zip, png, ico] }` (Fixtures) and a `urls` map, when the `downloads-generated` section renders, then the first `AssetDownload` is the zip labelled "Every brand file", the others follow in index order, each `href` is the file's URL from the map, and details read "1200 × 630 · 48 kB" for a 1200×630 PNG of 48,213 bytes and "15 kB" for the ICO (no dimensions).
- AC4. Given `assets` undefined, when the page renders, then the generated section shows the notice "Generated files appear here after `make brand-assets`." and no generated `AssetDownload`. Positive control: AC3's render, with the same query, finds three.
- AC5. Given `make gallery-build`, when it runs, then `tools/brand-assets.ts` runs before the Vite build (Makefile prerequisite) and every file named in `apps/gallery/brand-assets/index.json` (8 for jplimack) is emitted as a hashed file in `apps/gallery/dist/assets/` that the Downloads chunk references (none is inlined as a `data:` URL).
- AC6. Given the AC3 fixture with `favicon.ico` missing from `urls` (a stale index), when the generated section renders, then it lists only the zip and the social card.

## Cases not decided here
- `bytes` under 1,000: shown as "1 kB" (rounding up to at least 1), decided here (`detailOf`).

## Tests to write first
Page tests in `apps/gallery/src/pages/brand/downloads-page.test.tsx` (new; vitest `docs`, `make test FILTER=downloads-page`), whose full content is in Build notes step 3. Before the work the whole file fails with `Failed to resolve import "./downloads-page.tsx"`.
- AC1 — three one-line edits to existing tests (Build notes step 4): `brand-routes.test.tsx` "has one loader per brand page" expects `"Downloads"` after `"Applications"` (fails before: `expected [ 'Overview', 'Logo', 'Colour', …(7) ] to deeply equal [ 'Overview', 'Logo', 'Colour', …(8) ]`; the `describe.each(BRAND_ROUTES)` harness then renders `BrandDownloadsRoute`); `app-nav.test.tsx` `PAGE_LINKS` gains `"Downloads"` after `"Applications"` (fails before: "lists the same sections and page links in the same order"); `app.test.tsx` `PAGE_TITLES` gains `["/brand/downloads", "Downloads"]` (fails before: `Unable to find role="heading" and name "Downloads"`).
- AC2 — "offers every logo as SVG for light and dark" (write this one first) — with `assets` undefined and `urls` `{}`, asserts the `download` attributes equal `jplimack.logos.flatMap((logo) => [`jplimack-${logo.variant}-light.svg`, `jplimack-${logo.variant}-dark.svg`])` and every `href` starts with `"data:image/svg+xml"`.
- AC3 — "lists generated files with the zip first" — asserts `[href, label, meta]` of each link equal `[["/assets/z.zip", "Every brand file", "ZIP310 kB"], ["/assets/s.png", "Social card", "PNG1200 × 630 · 48 kB"], ["/assets/f.ico", "Favicon", "ICO15 kB"]]` (the meta span holds the format span then the detail span).
- AC4 — "explains how to generate files when there are none" — asserts the `.g-notice` `textContent` is `"Generated files appear here after make brand-assets."` and the `a.jp-asset-download` count is 0; positive control: the AC3 test's same query finds 3.
- AC5 — build check (Build notes step 9): the shell loop prints `ok <file>` for all 8 files of `index.json`. Fails before: without the Makefile prerequisite `gallery-build` writes no `index.json`, and with Vite's plain `?url` query `icon.svg`, `favicon.ico` and `apple-touch-icon.png` (under the 4 kB `assetsInlineLimit`) are inlined and print `MISSING` (seen in pre-flight).
- AC6 — "skips an index entry that has no bundled file" — asserts the `download` attributes equal `["jplimack-brand-assets.zip", "social-card.png"]`.

## Provides
- `apps/gallery/src/pages/brand/downloads-page.tsx`: `export interface GeneratedAssets { brand: string; files: GeneratedAsset[] }`, `export interface GeneratedAsset { file: string; label: string; format: string; width?: number; height?: number; bytes: number }` (mirrors T-0425's `index.json`), `export function BrandDownloadsPage({ brand, assets, urls }: { brand: Brand; assets: GeneratedAssets | undefined; urls: Record<string, string> })`, and `export function BrandDownloadsRoute({ brand }: { brand: Brand })` (return types inferred; registered as `/brand/downloads` in `BRAND_PAGES` and under the key `"Downloads"` in `BRAND_LOADERS`). Its last element is the `downloads-generated` `BrandSection`, followed by `</article>`.
- `apps/gallery/src/pages/brand/generated-assets.ts`: `export const GENERATED_ASSETS: GeneratedAssets | undefined` and `export const GENERATED_URLS: Record<string, string>` (file name → bundled URL) via `import.meta.glob`.
- `exportPalette(scheme: Scheme, hues: HueOverrides): LogoPalette` moved to `apps/gallery/src/logo-svg.ts`; `useHueOverrides(): HueOverrides` moved to `apps/gallery/src/theme-state.tsx`; brand-pages.tsx imports both.
- Makefile: `gallery-build: build brand-assets`.

## Relies on
- T-0423 — the `brand-assets` make target (`brand-assets: build playwright-install`) and `AssetRecord` (`{ file: string; label: string; format: "SVG" | "PNG" | "ICO" | "ZIP"; width?: number; height?: number; bytes: number }`) in `tools/brand-assets-build.ts`.
- T-0410 — `BRAND_LOADERS` (keyed by page label) in `apps/gallery/src/pages/brand-routes.ts`, the `BRAND_PAGES` registration convention and the `brand-routes.test.tsx` harness.
- T-0416 — the Applications entry this one follows in `BRAND_PAGES`, `BRAND_LOADERS`, `brand-routes.test.tsx`, `app-nav.test.tsx` `PAGE_LINKS` and `app.test.tsx` `PAGE_TITLES`.
- T-0405 — `AssetDownload` (`href`, `filename`, `label`, `format`, `detail`; meta span `.jp-asset-download__meta`).
- T-0425 — `apps/gallery/brand-assets/index.json` shaped `{ brand: string; files: AssetRecord[] }` with the zip record first, and `apps/gallery/brand-assets/jplimack-brand-assets.zip`.
- T-0406 — `BrandSection`.
- T-0351 — `apps/gallery/src/logo-svg.ts` exporting `logoSvg(logo: BrandLogo, palette: LogoPalette): string`, which this task extends with `exportPalette`.

## Contract
None for published packages. Makefile: `gallery-build` gains the `brand-assets` prerequisite, so CI's `make gallery-budget` job now installs Chromium through `playwright-install` (with `--with-deps` under `CI`, as the `test-e2e` job already does) and renders the assets before the Vite build.

## Measurement
- Benchmark: None: a static page; asset bytes are what the pipeline produces.
- Eval gate: None: not applicable. `make gallery-budget` must still pass: after T-0416 and this task, pre-flight measured initial JS 153,459 / 160,000 B and CSS 43,786 / 60,000 B gzipped (the Downloads page is a lazy chunk).

## Telemetry
None: a UI library emits none.

## Fixtures
Inline in the test (Build notes step 3): `{ brand: "JPlimack", files: [{ file: "jplimack-brand-assets.zip", label: "Every brand file", format: "ZIP", bytes: 310_000 }, { file: "social-card.png", label: "Social card", format: "PNG", width: 1200, height: 630, bytes: 48_213 }, { file: "favicon.ico", label: "Favicon", format: "ICO", bytes: 15_086 }] }` and `urls = { "jplimack-brand-assets.zip": "/assets/z.zip", "social-card.png": "/assets/s.png", "favicon.ico": "/assets/f.ico" }`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 11 plus T-0416 as now written: the build notes below were applied as written, each test failed before the work with the reason given, then `make typecheck`, `make test`, `make gallery-budget` (unsandboxed: it now launches Chromium), the AC5 loop (8 × `ok`) and `make lint` passed. Corrected here: Vite inlines `?url` assets under 4 kB as `data:` URLs, so the glob uses `?url&no-inline` (Vite 8 strips `no-inline` at build); `brand-pages.tsx` still calls `useThemeEditor` (Colour page), so that import stays while the `LogoPalette` and `HueOverrides` imports go; adding a brand page also changes `app-nav.test.tsx` and `app.test.tsx` (AC1); the browser checks (network panel, clicking downloads, deleting the folder) were replaced by AC4's render and AC5's file check; a stale index entry now has a criterion (AC6); page tests live in their own file like T-0415's. Depends on T-0416 instead of the cancelled T-0417 (merged into it). Exemplar: T-0415 (page and test file layout) and T-0407 (the logo `AssetDownload`s on the Logo page, copied here).

## Build notes
1. Read `apps/gallery/src/site-map.ts` (`BRAND_PAGES`), `apps/gallery/src/pages/brand-routes.ts` (`BRAND_LOADERS`), `apps/gallery/src/pages/brand-pages.tsx` (`useHueOverrides`, `exportPalette`, the logo downloads in `BrandLogoPage`), `apps/gallery/src/logo-svg.ts`, `apps/gallery/src/theme-state.tsx`, `packages/styles/src/components/asset-download/asset-download.tsx`, `Makefile` (`gallery-build`, `brand-assets`).
2. Write the test file of step 3 and the three edits of step 4 first, then run `make -o node_modules/.install-stamp test FILTER="downloads-page brand-routes app-nav app.test"`: expect the import failure and one failure in each of the other three files, as in Tests to write first. (A pnpm "ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK" warning in the sandbox is harmless.)
3. Create `apps/gallery/src/pages/brand/downloads-page.test.tsx`:
   ```tsx
   import { jplimack } from "@styles-src/brand/jplimack.ts";
   import { render } from "@testing-library/react";
   import { describe, expect, it } from "vitest";
   import { ThemeEditorProvider } from "../../theme-state.tsx";
   import { BrandDownloadsPage, type GeneratedAssets } from "./downloads-page.tsx";

   const ASSETS: GeneratedAssets = {
     brand: "JPlimack",
     files: [
       { file: "jplimack-brand-assets.zip", label: "Every brand file", format: "ZIP", bytes: 310_000 },
       {
         file: "social-card.png",
         label: "Social card",
         format: "PNG",
         width: 1200,
         height: 630,
         bytes: 48_213,
       },
       { file: "favicon.ico", label: "Favicon", format: "ICO", bytes: 15_086 },
     ],
   };
   const URLS: Record<string, string> = {
     "jplimack-brand-assets.zip": "/assets/z.zip",
     "social-card.png": "/assets/s.png",
     "favicon.ico": "/assets/f.ico",
   };

   function section(
     assets: GeneratedAssets | undefined,
     urls: Record<string, string>,
     id: string,
   ): Element {
     const { container } = render(
       <ThemeEditorProvider>
         <BrandDownloadsPage brand={jplimack} assets={assets} urls={urls} />
       </ThemeEditorProvider>,
     );
     const found = container.querySelector(`section[aria-labelledby="${id}"]`);
     if (!found) throw new Error(`no section ${id}`);
     return found;
   }

   describe("downloads page", () => {
     it("offers every logo as SVG for light and dark", () => {
       const links = Array.from(
         section(undefined, {}, "downloads-logos").querySelectorAll("a.jp-asset-download"),
       );
       expect(links.map((link) => link.getAttribute("download"))).toEqual(
         jplimack.logos.flatMap((logo) => [
           `jplimack-${logo.variant}-light.svg`,
           `jplimack-${logo.variant}-dark.svg`,
         ]),
       );
       for (const link of links) {
         expect(link.getAttribute("href")?.startsWith("data:image/svg+xml")).toBe(true);
       }
     });

     it("lists generated files with the zip first", () => {
       expect(
         Array.from(
           section(ASSETS, URLS, "downloads-generated").querySelectorAll("a.jp-asset-download"),
           (link) => [
             link.getAttribute("href"),
             link.querySelector(".jp-asset-download__label")?.textContent,
             link.querySelector(".jp-asset-download__meta")?.textContent,
           ],
         ),
       ).toEqual([
         ["/assets/z.zip", "Every brand file", "ZIP310 kB"],
         ["/assets/s.png", "Social card", "PNG1200 × 630 · 48 kB"],
         ["/assets/f.ico", "Favicon", "ICO15 kB"],
       ]);
     });

     it("skips an index entry that has no bundled file", () => {
       const { "favicon.ico": _missing, ...stale } = URLS;
       expect(
         Array.from(
           section(ASSETS, stale, "downloads-generated").querySelectorAll("a.jp-asset-download"),
           (link) => link.getAttribute("download"),
         ),
       ).toEqual(["jplimack-brand-assets.zip", "social-card.png"]);
     });

     it("explains how to generate files when there are none", () => {
       const generated = section(undefined, {}, "downloads-generated");
       expect(generated.querySelector(".g-notice")?.textContent).toBe(
         "Generated files appear here after make brand-assets.",
       );
       expect(generated.querySelectorAll("a.jp-asset-download")).toHaveLength(0);
     });
   });
   ```
4. Existing tests, one inserted line each, nothing else changed: in `apps/gallery/src/pages/brand-routes.test.tsx` add `      "Downloads",` after `      "Applications",` (inside "has one loader per brand page"); in `apps/gallery/src/app-nav.test.tsx` add `  "Downloads",` after `  "Applications",` in `PAGE_LINKS`; in `apps/gallery/src/app.test.tsx` add `  ["/brand/downloads", "Downloads"],` after `  ["/brand/applications", "Applications"],` in `PAGE_TITLES`.
5. Move the two helpers out of `apps/gallery/src/pages/brand-pages.tsx`:
   - Delete its `function useHueOverrides(): HueOverrides { … }` and `function exportPalette(scheme: Scheme, hues: HueOverrides): LogoPalette { … }` (with the JSDoc line above `exportPalette`).
   - In its imports: `import type { Brand, LogoPalette } from "@jplimack/styles/brand";` becomes `import type { Brand } from "@jplimack/styles/brand";`; delete the line `  type HueOverrides,` from the `@styles-src/theme/resolve.ts` import (keep `resolveChart`, `resolveRamp`, `resolveSemantic`, `type Scheme`); `import { logoSvg } from "../logo-svg.ts";` becomes `import { exportPalette, logoSvg } from "../logo-svg.ts";`; `import { useThemeEditor } from "../theme-state.tsx";` becomes `import { useHueOverrides, useThemeEditor } from "../theme-state.tsx";` (`BrandColourPage` still calls `useThemeEditor`).
   - Replace `apps/gallery/src/logo-svg.ts` with:
     ```ts
     import type { BrandLogo, LogoPalette } from "@jplimack/styles/brand";
     import { oklchToHex } from "@styles-src/theme/color.ts";
     import { type HueOverrides, resolveSemantic, type Scheme } from "@styles-src/theme/resolve.ts";
     import { createElement } from "react";
     import { renderToStaticMarkup } from "react-dom/server";

     export function logoSvg(logo: BrandLogo, palette: LogoPalette): string {
       return renderToStaticMarkup(createElement(logo.Artwork, { palette }));
     }

     /** Concrete colours for exported files, which cannot read CSS variables. */
     export function exportPalette(scheme: Scheme, hues: HueOverrides): LogoPalette {
       return {
         accent: oklchToHex(resolveSemantic("accent", scheme, hues)),
         onAccent: oklchToHex(resolveSemantic("accent-fg", scheme, hues)),
         ink: oklchToHex(resolveSemantic("fg", scheme, hues)),
       };
     }
     ```
   - In `apps/gallery/src/theme-state.tsx` add `import type { HueOverrides } from "@styles-src/theme/resolve.ts";` as the second import line (after the `@jplimack/styles` import) and append at the end of the file:
     ```tsx
     /** The editor's hue overrides, for colours that must be resolved outside CSS. */
     export function useHueOverrides(): HueOverrides {
       const { options } = useThemeEditor();
       return options.hues ?? {};
     }
     ```
6. Create `apps/gallery/src/pages/brand/generated-assets.ts` (paths are relative to `apps/gallery/src/pages/brand/`, so `../../../brand-assets` is `apps/gallery/brand-assets`, gitignored; `import.meta.glob` patterns must stay literal strings, and `no-inline` keeps Vite from inlining the files under 4 kB):
   ```ts
   import type { GeneratedAssets } from "./downloads-page.tsx";

   const index = import.meta.glob<GeneratedAssets>("../../../brand-assets/index.json", {
     eager: true,
     import: "default",
   });
   const files = import.meta.glob<string>("../../../brand-assets/*.{png,ico,svg,zip}", {
     eager: true,
     query: "?url&no-inline",
     import: "default",
   });

   export const GENERATED_ASSETS: GeneratedAssets | undefined = Object.values(index)[0];
   export const GENERATED_URLS: Record<string, string> = Object.fromEntries(
     Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1), url]),
   );
   ```
7. Create `apps/gallery/src/pages/brand/downloads-page.tsx`:
   ```tsx
   import { AssetDownload, BrandSection } from "@jplimack/styles";
   import type { Brand } from "@jplimack/styles/brand";
   import { exportPalette, logoSvg } from "../../logo-svg.ts";
   import { useHueOverrides } from "../../theme-state.tsx";
   import { PageHeader } from "../../ui.tsx";
   import { GENERATED_ASSETS, GENERATED_URLS } from "./generated-assets.ts";

   /** The shape of `apps/gallery/brand-assets/index.json`, written by `make brand-assets`. */
   export interface GeneratedAssets {
     brand: string;
     files: GeneratedAsset[];
   }

   export interface GeneratedAsset {
     file: string;
     label: string;
     format: string;
     width?: number;
     height?: number;
     bytes: number;
   }

   const SCHEMES = ["light", "dark"] as const;
   const BYTES_PER_KB = 1000;

   function detailOf(record: GeneratedAsset): string {
     return [
       record.width && record.height ? `${record.width} × ${record.height}` : undefined,
       `${Math.max(1, Math.round(record.bytes / BYTES_PER_KB))} kB`,
     ]
       .filter(Boolean)
       .join(" · ");
   }

   export function BrandDownloadsPage({
     brand,
     assets,
     urls,
   }: {
     brand: Brand;
     assets: GeneratedAssets | undefined;
     urls: Record<string, string>;
   }) {
     const hues = useHueOverrides();
     const slug = brand.name.toLowerCase();
     return (
       <article>
         <PageHeader
           eyebrow="Brand book"
           title="Downloads"
           lead="Every file is generated from the brand config. Regenerate with make brand-assets."
         />
         <BrandSection id="downloads-logos" title="Logos">
           <div className="g-grid-2">
             {brand.logos.flatMap((logo) =>
               SCHEMES.map((scheme) => (
                 <AssetDownload
                   key={`${logo.variant}-${scheme}`}
                   href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg(logo, exportPalette(scheme, hues)))}`}
                   filename={`${slug}-${logo.variant}-${scheme}.svg`}
                   label={`${logo.label}, for ${scheme} backgrounds`}
                   format="SVG"
                   detail={`Minimum width ${logo.minWidth}px`}
                 />
               )),
             )}
           </div>
         </BrandSection>
         <BrandSection id="downloads-generated" title="Favicons, app icons and social images">
           {assets === undefined ? (
             <p className="g-notice" role="note">
               Generated files appear here after <code>make brand-assets</code>.
             </p>
           ) : (
             <div className="g-grid-2">
               {assets.files.flatMap((record) => {
                 const url = urls[record.file];
                 return url
                   ? [
                       <AssetDownload
                         key={record.file}
                         href={url}
                         filename={record.file}
                         label={record.label}
                         format={record.format}
                         detail={detailOf(record)}
                       />,
                     ]
                   : [];
               })}
             </div>
           )}
         </BrandSection>
       </article>
     );
   }

   export function BrandDownloadsRoute({ brand }: { brand: Brand }) {
     return <BrandDownloadsPage brand={brand} assets={GENERATED_ASSETS} urls={GENERATED_URLS} />;
   }
   ```
8. Register and build. In `apps/gallery/src/site-map.ts`, after the `"Applications"` entry (the last in `BRAND_PAGES`), add:
   ```ts
     {
       path: "/brand/downloads",
       label: "Downloads",
       description: "Logos, icons, the social card and one zip of everything.",
     },
   ```
   In `apps/gallery/src/pages/brand-routes.ts`, after the `Applications` loader (the last in `BRAND_LOADERS`), add:
   ```ts
     Downloads: () =>
       import("./brand/downloads-page.tsx").then((module) => module.BrandDownloadsRoute),
   ```
   In `Makefile`, change the line `gallery-build: build ## Build the static gallery site.` to `gallery-build: build brand-assets ## Build the static gallery site (renders brand assets first).`. Do not change `gallery` (dev): it shows the notice until `make brand-assets` has run once.
9. Gates: `make -o node_modules/.install-stamp typecheck` and `make -o node_modules/.install-stamp test` (sandboxed); then, unsandboxed (it now runs `brand-assets`, which launches Chromium), `make -o node_modules/.install-stamp gallery-budget`, confirming its output prints `tools/brand-assets.ts` and `brand-assets: 8 files in apps/gallery/brand-assets` before `vite v8.4.0 building`. Then run the AC5 check from the repository root and record its output (expected: eight `ok` lines, no `MISSING`):
   ```sh
   for f in $(jq -r '.files[].file' apps/gallery/brand-assets/index.json); do hashed=$(cd apps/gallery/dist/assets && ls "${f%.*}"-????????."${f##*.}" 2>/dev/null); if [ -n "$hashed" ] && grep -q "$hashed" apps/gallery/dist/assets/downloads-page-*.js; then echo "ok $f"; else echo "MISSING $f"; fi; done
   ```
   Finally, unsandboxed, `make fmt` then `make lint`. If an unsandboxed run is refused, report `gallery-budget`, AC5 and lint as not run.

## Evidence
- Built by a Sonnet builder from this specification, commit d06fd1b, 2026-11-30.
- AC5: all 8 generated files bundled into the gallery build (`ok` for each).
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2675 passed. `make test-react18`: 2675 passed. `make gallery-budget`: 153,470 / 160,000 JS. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
