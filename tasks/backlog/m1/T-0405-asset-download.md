---
id: T-0405
title: Add the AssetDownload brand component
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/components/asset-download, packages/styles/manifest.generated.json, packages/styles/src/components/index.generated.ts, packages/styles/src/styles.generated.css]
reuses: []
profile: ""
relates_to: []
derived_from: "E-006 (brand components for the brand book) — AssetDownload; replaces the SVG download buttons in BrandLogoPage, apps/gallery/src/pages/brand-pages.tsx"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
An app can offer one brand file for download with its name, format and size, using `<AssetDownload>`.

## Out of scope
- Generating files in the browser (canvas PNG export): stays a gallery button in BrandLogoPage until generated PNGs exist (T-0423, T-0418).
- A list or grid of downloads: callers stack them; the Downloads page does (T-0418).
- Tracking downloads: a UI library emits no telemetry.

## Acceptance criteria
- AC1. Given `<AssetDownload href="/brand/mark.svg" filename="jplimack-mark.svg" label="Mark, for light backgrounds" format="SVG" detail="64 × 64" />`, when it renders, then the root is an `<a class="jp-asset-download">` with `href="/brand/mark.svg"` and `download="jplimack-mark.svg"`, and its text contains, in order, the label, "SVG", "64 × 64" and "Download".
- AC2. Given `actionLabel="Télécharger"`, when it renders, then `.jp-asset-download__action` reads "Télécharger" and "Download" appears nowhere. Positive control: AC1's render finds "Download" in the same element.
- AC3. Given `preview={<svg />}`, when it renders, then `.jp-asset-download__preview` exists with `aria-hidden="true"` and contains the svg; without `preview` it does not exist. Positive control: the first render's query is non-null.

## Cases not decided here
- A `data:` URL `href`: passed through untouched; the gallery relies on it (T-0407). The browser honours `download` for `data:` and same-origin URLs only; cross-origin URLs open instead of downloading — documented in a11y/usage, not enforced.
- No `detail`: the meta line shows the format alone (covered by the example `NoDetail`; no separate criterion, as the absence is visual only and AC1 asserts the present form).

## Tests to write first
- AC1 — "links the file with a download name and describes it" — `packages/styles/src/components/asset-download/asset-download.test.tsx` (vitest `styles`; write this one first) — renders the AC1 props; with `const link = screen.getByRole("link")` asserts `link.className` contains `"jp-asset-download"`, `link.getAttribute("href")` equals `"/brand/mark.svg"`, `link.getAttribute("download")` equals `"jplimack-mark.svg"`, and `link.textContent` equals `"Mark, for light backgroundsSVG64 × 64Download"` — fails before the work because the scaffold renders a div, so `getByRole("link")` throws.
- AC2 — "translates the action label" — same file — renders the AC1 props plus `actionLabel="Télécharger"` and asserts `container.querySelector(".jp-asset-download__action")?.textContent` equals `"Télécharger"` and `screen.queryByText(/Download/)` is null; only after those two assertions, as the positive control in the same test, renders the AC1 props without `actionLabel` and asserts that render's own `container.querySelector(".jp-asset-download__action")?.textContent` equals `"Download"` (rendering the control first would put "Download" on the screen and break the `queryByText` assertion) — fails before the work because there is no `.jp-asset-download__action`.
- AC3 — "shows a decorative preview only when given" — same file — with `preview={<svg />}` asserts `container.querySelector(".jp-asset-download__preview")?.getAttribute("aria-hidden")` equals `"true"` and `container.querySelector(".jp-asset-download__preview svg")` is non-null; without `preview` the first query is null — fails before the work because the preview query returns null in the `preview` render.

## Provides
- `AssetDownload` from `@jplimack/styles`: `export const AssetDownload: ForwardRefExoticComponent<AssetDownloadProps & RefAttributes<HTMLAnchorElement>>`.
- `export interface AssetDownloadProps extends Omit<ComponentPropsWithoutRef<"a">, "href" | "download" | "children"> { href: string; filename: string; label: string; format: string; detail?: string; actionLabel?: string; preview?: ReactNode }`.
- Classes `.jp-asset-download`, `__preview`, `__text`, `__label`, `__meta`, `__format`, `__action`; CSS variable `--jp-asset-download-radius`.
- Stylesheet `@jplimack/styles/css/asset-download.css`.

## Relies on
None: uses `ArrowDownIcon` from `packages/styles/src/internal/icons.tsx` (exists).

## Contract
New public export `AssetDownload`, `AssetDownloadProps`; classes and `--jp-asset-download-radius`. Additive (`feat:`).

## Measurement
- Benchmark: `asset-download.css` at most 400 bytes gzipped (provisional: no evidence yet), measured after `make build` with `gzip -c packages/styles/dist/css/asset-download.css | wc -c`. `make pack-check` passes.
- Eval gate: None: no eval set for UI components.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `packages/styles/src/components/link/*` (anchor styling and focus ring) and `badge/*` (server-safe). Preflight 2026-11-29: the Build notes 3 component and the `LogoFile` example were typechecked against `tsconfig.base.json` (tsc 7.0.2).

## Build notes
1. Read: the component contract (rule 6 focus-visible; rule 12 translatable strings), `packages/styles/src/components/link/link.tsx` and `link.css` (anchor styling and focus ring), `packages/styles/src/internal/icons.tsx` (`ArrowDownIcon`).
2. `make -o node_modules/.install-stamp new-component NAME=asset-download CATEGORY=brand`. Run every make target in these notes with `-o node_modules/.install-stamp`: dependencies are already installed and the sandbox blocks the install step.
3. `asset-download.tsx`, server-safe (an anchor with no handlers; no `"use client"`). `forwardRef<HTMLAnchorElement, AssetDownloadProps>`; destructure `{ href, filename, label, format, detail, actionLabel = "Download", preview, className, ...rest }`; imports `forwardRef`, `type ComponentPropsWithoutRef`, `type ReactNode` from `react`, `cx` from `../../internal/cx.ts`, `ArrowDownIcon` from `../../internal/icons.tsx`. Markup:
   ```tsx
   <a ref={ref} href={href} download={filename} className={cx("jp-asset-download", className)} {...rest}>
     {preview ? <span className="jp-asset-download__preview" aria-hidden="true">{preview}</span> : null}
     <span className="jp-asset-download__text">
       <span className="jp-asset-download__label">{label}</span>
       <span className="jp-asset-download__meta"><span className="jp-asset-download__format">{format}</span>{detail ? <span>{detail}</span> : null}</span>
     </span>
     <span className="jp-asset-download__action"><ArrowDownIcon aria-hidden="true" />{actionLabel}</span>
   </a>
   ```
   JSDoc: `href` "URL of the file: a path, an absolute same-origin URL or a `data:` URL.", `filename` "Name the browser saves the file as.", `label` "What the file is, e.g. \"Mark, for dark backgrounds\".", `format` "File format, shown as a small label, e.g. \"SVG\".", `detail` "Dimensions or size, e.g. \"1200 × 630 · 48 kB\".", `actionLabel` "Visible action text, for translation." `@default "Download"`, `preview` "A small decorative preview, such as the logo itself.". Component: "A link that downloads one brand file and says what it is."
4. `asset-download.css`:
   - `.jp-asset-download { display: flex; align-items: center; gap: var(--jp-space-4); padding: var(--jp-space-3) var(--jp-space-4); border: var(--jp-border-width) solid var(--jp-color-border); border-radius: var(--jp-asset-download-radius, var(--jp-radius-md)); background: var(--jp-color-surface); color: var(--jp-color-fg); font-family: var(--jp-font-sans); font-size: var(--jp-text-sm); line-height: var(--jp-leading-sm); text-decoration: none; transition: border-color var(--jp-duration-fast) var(--jp-ease-out); }`
   - `:hover { border-color: var(--jp-color-border-strong); }`
   - `:focus-visible { outline: var(--jp-ring-width) solid var(--jp-color-ring); outline-offset: var(--jp-ring-offset); }`
   - `__preview { display: grid; place-items: center; flex: none; inline-size: var(--jp-space-12); block-size: var(--jp-space-12); border-radius: var(--jp-radius-sm); background: var(--jp-color-bg-subtle); }` and `__preview svg, __preview img { max-inline-size: 100%; max-block-size: 100%; }`
   - `__text { display: grid; flex: 1; gap: var(--jp-space-0-5); min-inline-size: 0; }`, `__label { font-weight: var(--jp-weight-label); overflow-wrap: anywhere; }`, `__meta { display: flex; flex-wrap: wrap; gap: var(--jp-space-2); color: var(--jp-color-fg-muted); font-size: var(--jp-text-xs); }`, `__format { font-family: var(--jp-font-mono); }`
   - `__action { display: inline-flex; flex: none; align-items: center; gap: var(--jp-space-1); color: var(--jp-color-accent-text); font-weight: var(--jp-weight-label); }` and `__action svg { inline-size: 1em; block-size: 1em; }`
   - `accent-text` on `surface` is a required AA pair.
5. Meta: `name: "AssetDownload"`, `category: "brand"`, `parts: ["AssetDownload"]`, description "A link that downloads one brand file (logo, icon, social image, archive) and states its format and size.", a11y ["A real <a download>: keyboard and screen readers treat it as a link; its name reads the label, format, detail and action in order.", "The preview is hidden from assistive technology; the label must describe the file.", "Browsers only honour `download` for same-origin and data: URLs; others open in the tab."], cssVars `--jp-asset-download-radius` "Corner radius. Defaults to --jp-radius-md.", usage do ["Say which background a logo file is for in `label`."], dont ["Don't use it for actions that are not a file download; use Button."], `related: ["Link", "Button", "Logo"]`, `playground: { props: { href: "#", filename: "jplimack-mark.svg", label: "Mark, for light backgrounds", format: "SVG", detail: "64 × 64" } }`.
6. Examples (4), each one link; hrefs are fragment links so the generated tests never fetch. Import `Logo` from `../logo/logo.tsx`.
   - `LogoFile`: `<AssetDownload href="#mark-light" filename="jplimack-mark.svg" label="Mark, for light backgrounds" format="SVG" detail="64 × 64" preview={<Logo variant="mark" height="2rem" label="" />} />`
   - `SocialImage`: `<AssetDownload href="#social-card" filename="jplimack-social-card.png" label="Social card" format="PNG" detail="1200 × 630 · 48 kB" />`
   - `Archive`: `<AssetDownload href="#brand-assets" filename="jplimack-brand-assets.zip" label="Every brand asset" format="ZIP" detail="14 files · 310 kB" />`
   - `NoDetail`: `<AssetDownload href="#favicon" filename="favicon.ico" label="Favicon" format="ICO" />`
7. Gates: `make generate`, `make typecheck`, `make test`, `make build` then the gzip command in Measurement, `make pack-check`. Do not run `make lint` or `make fmt` (the component contract forbids it in a builder's worktree); format as Biome would and report lint as not run. The three generated files in `touches` (`manifest.generated.json`, `components/index.generated.ts`, `styles.generated.css`) are also rewritten by the other brand-component tasks built in parallel (T-0400, T-0402, T-0403, T-0404, T-0405, T-0406); never merge them by hand: after rebasing onto main, run `make -o node_modules/.install-stamp generate` and keep its output.
8. Browser check: `make gallery`, open http://localhost:5173/#/components/asset-download and switch the scheme with the `ThemeToggle` in the gallery header. Light: each `a.jp-asset-download` is a white card with a thin border, the label in ink, the format and detail in muted ink, and "Download" with its arrow in the accent text colour; dark: the same on the dark surface, with every text still readable. In both schemes, Tab moves to each example link and shows a focus outline in `--jp-color-ring`; hovering darkens only the border; at preview width "Phone · 375" no example overflows horizontally, a label that does not fit (the `LogoFile` one, "Mark, for light backgrounds", next to its preview) wraps inside the card, and "Download" stays at the end of the row on one line. In the Elements panel, the `LogoFile` preview's `Logo` (rendered with `label=""`) has `aria-hidden="true"`.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
