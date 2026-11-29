---
id: T-0418
title: Add the brand book's Downloads page
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0351, T-0405, T-0410, T-0417, T-0423, T-0425]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/downloads-page.tsx, apps/gallery/src/pages/brand/generated-assets.ts, apps/gallery/src/site-map.ts, apps/gallery/src/pages/brand-routes.ts, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/pages/brand-pages.tsx, apps/gallery/src/logo-svg.ts, apps/gallery/src/theme-state.tsx, Makefile]
reuses: [T-0405, T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Downloads; files from T-0052's pipeline (apps/gallery/brand-assets/, T-0423 to T-0425)"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Anyone can download every brand file (logos, favicons, app icons, social card and one zip of everything) from one page of the brand book.

## Out of scope
- Producing the files: T-0423, T-0424, T-0425.
- A PDF of the brand book: T-0426 adds a link here.
- Hosting the files outside the gallery (CDN, package exports): not planned.

## Acceptance criteria
- AC1. Given `BRAND_PAGES` and `BRAND_ROUTES`, when they are read, then `{ path: "/brand/downloads", label: "Downloads", description: "Logos, icons, the social card and one zip of everything." }` is the last brand entry, after "Applications", has a loader, and the harness renders it with one h1 and no axe violations.
- AC2. Given the page with `jplimack`, when the `downloads-logos` section renders, then it holds one `a.jp-asset-download` per logo and scheme (6 for jplimack) with `download="jplimack-<variant>-<scheme>.svg"` and an `href` starting `data:image/svg+xml`.
- AC3. Given `BrandDownloadsPage` with `assets = { brand: "JPlimack", files: [zip, png, ico] }` (fixture below) and a `urls` map, when the `downloads-generated` section renders, then the first `AssetDownload` is the zip labelled "Every brand file", the others follow in index order, each `href` is the file's URL from the map, and details read "1200 × 630 · 48 kB" for a 1200×630 PNG of 48,213 bytes and "15 kB" for the ICO (no dimensions).
- AC4. Given `assets` undefined, when the page renders, then the generated section shows the notice "Generated files appear here after `make brand-assets`." and no generated `AssetDownload`. Positive control: AC3's render, with the same query, finds three.
- AC5. Given `make gallery-build`, when it runs, then `make brand-assets` runs first (Makefile prerequisite) and the built gallery's Downloads page links resolve to files in `apps/gallery/dist/assets/` (Build notes 7 gives the check).

## Cases not decided here
- An index entry whose file is missing from the URL map (stale index): skipped, decided here (the page lists only files it can link).
- `bytes` under 1,000: shown as "1 kB" (rounding up to at least 1), decided here.

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (vitest `docs`). Page tests render `<ThemeEditorProvider><BrandDownloadsPage brand={jplimack} assets={assets} urls={urls} /></ThemeEditorProvider>` (import from `./brand/downloads-page.tsx`) with the `assets` and `urls` each test names, and find sections as `container.querySelector('section[aria-labelledby="<id>"]')`.
- AC1 — "ends the brand book with Downloads" — changes T-0410's AC1 expected label list to `["Overview", "Logo", "Colour", "Typography", "Voice and tone", "Iconography", "Imagery", "Motion", "Layout and spacing", "Applications", "Downloads"]` and asserts `BRAND_ROUTES.at(-1)?.path` equals `"/brand/downloads"`; the `describe.each(BRAND_ROUTES)` harness then renders it (through `BrandDownloadsRoute`) — fails before the work because the list ends at "Applications".
- AC2 — "offers every logo as SVG for light and dark" (write this one first among the page tests) — with `assets={undefined}` and `urls={{}}`, in the `downloads-logos` section asserts `Array.from(section.querySelectorAll("a.jp-asset-download"), (link) => link.getAttribute("download"))` equals `jplimack.logos.flatMap((logo) => [`jplimack-${logo.variant}-light.svg`, `jplimack-${logo.variant}-dark.svg`])` (6 names) and every link's `href` starts with `"data:image/svg+xml"` — fails before the work because `./brand/downloads-page.tsx` does not exist.
- AC3 — "lists generated files with the zip first" — with the Fixtures `assets` and `urls`, in the `downloads-generated` section asserts `Array.from(section.querySelectorAll("a.jp-asset-download"), (link) => [link.getAttribute("href"), link.querySelector(".jp-asset-download__label")?.textContent, link.querySelector(".jp-asset-download__meta")?.textContent])` equals `[["/assets/z.zip", "Every brand file", "ZIP310 kB"], ["/assets/s.png", "Social card", "PNG1200 × 630 · 48 kB"], ["/assets/f.ico", "Favicon", "ICO15 kB"]]` — fails before the work because the page module does not exist.
- AC4 — "explains how to generate files when there are none" — with `assets={undefined}`, asserts the `downloads-generated` section's `.g-notice` `textContent` equals `"Generated files appear here after make brand-assets."` and its `a.jp-asset-download` count is 0; positive control: AC3's test finds 3 through the same query — fails before the work because the page module does not exist.
- AC5 — build check (Build notes 7), recorded in the report: the `make gallery-build` output shows `tools/brand-assets.ts` running before the Vite build, and each generated link on the preview returns 200.

## Provides
- `apps/gallery/src/pages/brand/downloads-page.tsx`: `export interface GeneratedAssets { brand: string; files: GeneratedAsset[] }`, `export interface GeneratedAsset { file: string; label: string; format: string; width?: number; height?: number; bytes: number }` (mirrors T-0425's `index.json`), `export function BrandDownloadsPage({ brand, assets, urls }: { brand: Brand; assets: GeneratedAssets | undefined; urls: Record<string, string> })`, and `export function BrandDownloadsRoute({ brand }: { brand: Brand })` (return types inferred; the route is registered as `/brand/downloads` in `BRAND_PAGES` and under the key `"Downloads"` in `BRAND_LOADERS`).
- `apps/gallery/src/pages/brand/generated-assets.ts`: `export const GENERATED_ASSETS: GeneratedAssets | undefined` and `export const GENERATED_URLS: Record<string, string>` (file name → bundled URL) via `import.meta.glob`.
- `exportPalette(scheme: Scheme, hues: HueOverrides): LogoPalette` moved to `apps/gallery/src/logo-svg.ts`; `useHueOverrides(): HueOverrides` moved to `apps/gallery/src/theme-state.tsx`; brand-pages.tsx imports both.
- Makefile: `gallery-build: build brand-assets`.

## Relies on
- T-0423 — the `brand-assets` make target and the `AssetRecord` list it writes.
- T-0410 — `BRAND_LOADERS` (keyed by page label) in `apps/gallery/src/pages/brand-routes.ts`, the `BRAND_PAGES` registration convention and the `brand-routes.test.tsx` harness.
- T-0417 — the Applications entry this one follows (route order).
- T-0405 — `AssetDownload` (`href`, `filename`, `label`, `format`, `detail`).
- T-0425 — `apps/gallery/brand-assets/index.json` shaped `{ brand: string; files: AssetRecord[] }` with the zip record first, and `apps/gallery/brand-assets/jplimack-brand-assets.zip`. The `brand-assets` make target (`brand-assets: build playwright-install`) and `AssetRecord` (`{ file: string; label: string; format: "SVG" | "PNG" | "ICO" | "ZIP"; width?: number; height?: number; bytes: number }`) are T-0423's, which T-0425 depends on.
- T-0406 — `BrandSection`.
- T-0351 — `apps/gallery/src/logo-svg.ts` exporting `logoSvg(logo: BrandLogo, palette: LogoPalette): string`, which this task extends with `exportPalette`.

## Contract
None for published packages. Makefile: `gallery-build` gains the `brand-assets` prerequisite, so CI's `make gallery-build` job now installs Chromium through `playwright-install` (T-0420).

## Measurement
- Benchmark: None: a static page; asset bytes are what the pipeline produces.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline in the test: `{ brand: "JPlimack", files: [{ file: "jplimack-brand-assets.zip", label: "Every brand file", format: "ZIP", bytes: 310_000 }, { file: "social-card.png", label: "Social card", format: "PNG", width: 1200, height: 630, bytes: 48_213 }, { file: "favicon.ico", label: "Favicon", format: "ICO", bytes: 15_086 }] }` and `urls = { "jplimack-brand-assets.zip": "/assets/z.zip", "social-card.png": "/assets/s.png", "favicon.ico": "/assets/f.ico" }`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/site-map.ts` (`BRAND_PAGES`), `apps/gallery/src/pages/brand-routes.ts` (`BRAND_LOADERS`), `apps/gallery/src/pages/brand-pages.tsx` (`useHueOverrides`, `exportPalette`, the logo downloads from T-0407), `apps/gallery/src/logo-svg.ts` (T-0351), `apps/gallery/src/theme-state.tsx`, `Makefile` (`gallery-build`).
2. Move `exportPalette` into `logo-svg.ts` (exported, same body) and `useHueOverrides` into `theme-state.tsx` (exported, same body); update imports in brand-pages.tsx.
3. `generated-assets.ts`:
   ```ts
   import type { GeneratedAssets } from "./downloads-page.tsx";
   const index = import.meta.glob<GeneratedAssets>("../../../brand-assets/index.json", { eager: true, import: "default" });
   const files = import.meta.glob<string>("../../../brand-assets/*.{png,ico,svg,zip}", { eager: true, query: "?url", import: "default" });
   export const GENERATED_ASSETS: GeneratedAssets | undefined = Object.values(index)[0];
   export const GENERATED_URLS: Record<string, string> = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1), url]));
   ```
   Paths are relative to `apps/gallery/src/pages/brand/`, so `../../../brand-assets` is `apps/gallery/brand-assets` (gitignored by T-0423).
4. `downloads-page.tsx`. Imports: `import { AssetDownload, BrandSection } from "@jplimack/styles";`, `import type { Brand } from "@jplimack/styles/brand";`, `import { exportPalette, logoSvg } from "../../logo-svg.ts";`, `import { useHueOverrides } from "../../theme-state.tsx";`, `import { PageHeader } from "../../ui.tsx";`, `import { GENERATED_ASSETS, GENERATED_URLS } from "./generated-assets.ts";`. Constants: `const SCHEMES = ["light", "dark"] as const;` and `const BYTES_PER_KB = 1000;`. `BrandDownloadsPage` renders `<article>` with `<PageHeader eyebrow="Brand book" title="Downloads" lead="Every file is generated from the brand config. Regenerate with make brand-assets." />` and two sections:
   - `<BrandSection id="downloads-logos" title="Logos">` holding `<div className="g-grid-2">` with, for each `logo` of `brand.logos` and each `scheme` of `SCHEMES`, exactly the `AssetDownload` T-0407 puts on the Logo page: `<AssetDownload key={`${logo.variant}-${scheme}`} href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg(logo, exportPalette(scheme, hues)))}`} filename={`${slug}-${logo.variant}-${scheme}.svg`} label={`${logo.label}, for ${scheme} backgrounds`} format="SVG" detail={`Minimum width ${logo.minWidth}px`} />`, with `const hues = useHueOverrides();` and `const slug = brand.name.toLowerCase();` at the top of the component.
   - `<BrandSection id="downloads-generated" title="Favicons, app icons and social images">`: when `assets` is `undefined`, `<p className="g-notice" role="note">Generated files appear here after <code>make brand-assets</code>.</p>`; otherwise a `<div className="g-grid-2">` of one `AssetDownload` per record of `assets.files` (already zip first, T-0425) whose `urls[record.file]` is defined, skipping the rest: `href={url}`, `filename={record.file}`, `label={record.label}`, `format={record.format}`, `detail={detailOf(record)}`, `key={record.file}`, where module-level `function detailOf(record: GeneratedAsset): string { return [record.width && record.height ? `${record.width} × ${record.height}` : undefined, `${Math.max(1, Math.round(record.bytes / BYTES_PER_KB))} kB`].filter(Boolean).join(" · "); }`. Build the list with `assets.files.flatMap((record) => { const url = urls[record.file]; return url ? [<AssetDownload key={record.file} href={url} filename={record.file} label={record.label} format={record.format} detail={detailOf(record)} />] : []; })` so `url` is narrowed under `noUncheckedIndexedAccess`.
   `BrandDownloadsRoute` is `return <BrandDownloadsPage brand={brand} assets={GENERATED_ASSETS} urls={GENERATED_URLS} />;`.
5. Register: in `site-map.ts` add last in `BRAND_PAGES` `{ path: "/brand/downloads", label: "Downloads", description: "Logos, icons, the social card and one zip of everything." }`; in `BRAND_LOADERS` add `Downloads: () => import("./brand/downloads-page.tsx").then((module) => module.BrandDownloadsRoute),`.
6. Makefile: change `gallery-build: build ## Build the static gallery site.` to `gallery-build: build brand-assets ## Build the static gallery site (renders brand assets first).`. Do not change `gallery` (dev) — it shows the notice until `make brand-assets` has run once.
7. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`. Then ask for an unsandboxed run of `make -o node_modules/.install-stamp gallery-build` (it now runs `brand-assets`, which launches Chromium, and the sandbox blocks that); if it is refused, report AC5 as not run. When it runs: confirm its output shows `tools/brand-assets.ts` before the Vite build, then start the built site with `./bin/pnpm-12.23.0 --filter @jplimack/styles-gallery preview` (no make target serves the built site), open http://localhost:4173/#/brand/downloads with the DevTools Network panel open, click each link in "Favicons, app icons and social images", and record that each request returns 200. Finally ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
8. Browser check: `make brand-assets` (unsandboxed, as above), then `make gallery`, open http://localhost:5173/#/brand/downloads and switch the scheme with the `ThemeToggle` in the gallery header. Light: "Logos" shows six download cards on the white surface, "Favicons, app icons and social images" shows the zip card first and no notice; dark: the same cards on the dark surface with readable label, meta and "Download" text. In either scheme, clicking a card saves a file with the stated name, and the zip opens and lists the files. Then delete `apps/gallery/brand-assets/` and reload: the notice "Generated files appear here after make brand-assets." shows in its place, in light and in dark.
9. Pitfall: `import.meta.glob` patterns must be literal strings (Vite rewrites them at build time); do not build them from variables.
