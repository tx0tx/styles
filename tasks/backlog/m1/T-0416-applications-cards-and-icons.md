---
id: T-0416
title: Show social cards and app icons on the brand book's Applications page
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0410, T-0415, T-0422]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/applications-page.tsx, apps/gallery/src/site-map.ts, apps/gallery/src/pages/brand-routes.ts, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0422, T-0406]
profile: ""
relates_to: [T-0423, T-0424]
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Applications: social/OG cards, favicon and app icons"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A designer can preview the brand's social link card and every favicon and app icon exactly as the asset pipeline will export them.

## Out of scope
- Email signature, slide header and document header: T-0417 (same page, next section).
- Producing the files: T-0423 (icons), T-0424 (social card); downloading them: T-0418.

## Acceptance criteria
- AC1. Given `BRAND_PAGES` and `BRAND_ROUTES`, when they are read, then `{ path: "/brand/applications", label: "Applications", description: "Social cards, favicons, app icons, email signatures, slides and documents." }` comes right after "Layout and spacing" and has a loader, and the harness renders it with one h1 and no axe violations.
- AC2. Given the page with `jplimack`, when the `applications-social` section renders, then it holds two `svg[role="img"]` with `viewBox="0 0 1200 630"`, named "Social card: Software that stays out of your way." and "Social card: Getting started with @jplimack/styles", both inside an element with `data-theme="light"`.
- AC3. Given the `applications-icons` section, when it renders, then it has five figures captioned, in order, "favicon.ico · 16 × 16", "favicon.ico · 32 × 32", "apple-touch-icon.png · 180 × 180", "icon-192.png · 192 × 192", "icon-maskable-512.png · 512 × 512"; the touch icon's nested mark `svg` has `x="21.6"` (180 × `ICON_PADDING.touch`, 0.12, as T-0422's AC3 prints it) and the maskable one `x="112.64"` (512 × `ICON_PADDING.maskable`, 0.22).
- AC4. Given `make gallery`, when `#/brand/applications` is viewed with the gallery in light and in dark, then the previews stay light (they match the exported files), the 16 px favicon is shown at true size and is legible, and the maskable preview shows its dashed safe-zone circle with the whole mark inside it (Build notes 8 lists what is seen in each scheme).

## Cases not decided here
- A consumer brand without a `mark` logo (T-0432): `AppIcon` throws (T-0422 AC4) and the page's `ErrorBoundary` shows its alert; decided here as acceptable, since `Logo` behaves the same.

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (vitest `docs`). Page tests render `<ThemeEditorProvider><BrandApplicationsPage brand={jplimack} /></ThemeEditorProvider>` (import from `./brand/applications-page.tsx`) and find sections as `container.querySelector('section[aria-labelledby="<id>"]')`.
- AC1 — "lists Applications after Layout and spacing" — changes T-0410's AC1 expected label list to `["Overview", "Logo", "Colour", "Typography", "Voice and tone", "Iconography", "Imagery", "Motion", "Layout and spacing", "Applications"]` and asserts `BRAND_ROUTES.find((route) => route.label === "Applications")` has `path` `"/brand/applications"`; the `describe.each(BRAND_ROUTES)` harness then renders it — fails before the work because the list ends at "Layout and spacing".
- AC2 — "previews the default and a page-specific social card in light" (write this one first among the page tests) — in the `applications-social` section asserts `Array.from(section.querySelectorAll('svg[role="img"]'), (svg) => [svg.getAttribute("viewBox"), svg.getAttribute("aria-label")])` equals `[["0 0 1200 630", `Social card: ${jplimack.tagline}`], ["0 0 1200 630", "Social card: Getting started with @jplimack/styles"]]` and that each of them has `closest('[data-theme="light"]')` non-null — fails before the work because `./brand/applications-page.tsx` does not exist.
- AC3 — "previews every exported icon with its file name and size" — in the `applications-icons` section asserts the `figcaption` texts equal `["favicon.ico · 16 × 16", "favicon.ico · 32 × 32", "apple-touch-icon.png · 180 × 180", "icon-192.png · 192 × 192", "icon-maskable-512.png · 512 × 512"]`, the third figure's `svg svg` has `getAttribute("x")` `"21.6"` and the fifth's `"112.64"` — fails before the work because the page module does not exist.
- AC4 — browser check (Build notes 8), recorded in the report with what was seen in light and in dark.

## Provides
- `apps/gallery/src/pages/brand/applications-page.tsx`: `export function BrandApplicationsPage({ brand }: { brand: Brand })` (return type inferred), registered as `/brand/applications` (`BRAND_LOADERS` key `"Applications"`), with sections `applications-social` and `applications-icons` (T-0417 appends more).
- Gallery CSS `.g-app-preview`, `.g-social-card`, `.g-icon-previews`, `.g-maskable`.

## Relies on
- T-0410 — `BRAND_LOADERS` (keyed by page label), `BRAND_ROUTES` and the harness; `BRAND_PAGES` in `site-map.ts` (T-0370).
- T-0415 — the "Layout and spacing" entry this one is inserted after.
- T-0422 — `SocialCard`, `AppIcon` and `ICON_PADDING` from `packages/styles/src/brand/templates.tsx` (re-exported by `@jplimack/styles/brand`; the gallery imports the source module).
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`jplimack`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/site-map.ts` (`BRAND_PAGES`), `apps/gallery/src/pages/brand-routes.ts` (`BRAND_LOADERS`), `apps/gallery/src/pages/brand/layout-page.tsx` (structure), `packages/styles/src/brand/templates.tsx` (T-0422), and `.g-logo-tile` in `apps/gallery/src/gallery.css` (a `data-theme` scoped tile).
2. Register: in `site-map.ts` add after the Layout entry `{ path: "/brand/applications", label: "Applications", description: "Social cards, favicons, app icons, email signatures, slides and documents." }`; in `BRAND_LOADERS` add `Applications: () => import("./brand/applications-page.tsx").then((module) => module.BrandApplicationsPage),`.
3. Imports: `import { BrandSection } from "@jplimack/styles";`, `import type { Brand } from "@jplimack/styles/brand";`, `import { AppIcon, ICON_PADDING, SocialCard } from "@styles-src/brand/templates.tsx";` (values come through `@styles-src`, because the vitest `docs` project aliases `@jplimack/styles`, `/themes` and `/tokens` but not `/brand`, so a runtime `/brand` import would load the possibly stale built package in tests), `import { PageHeader } from "../../ui.tsx";`. Constants: `const TOUCH_PREVIEW_PX = 90;`, `const ANDROID_PREVIEW_PX = 96;`, `const MASKABLE_PREVIEW_PX = 128;` and `const previewStyle = (px: number) => ({ inlineSize: `${px}px`, blockSize: `${px}px` });`. Page: PageHeader (eyebrow "Brand book", title "Applications", lead "The brand where people meet it first: link previews, browser tabs, home screens, inboxes and slides.").
4. `applications-social`, title "Social and link previews", description "Open Graph and social cards are 1200 × 630. The headline is the tagline unless a page sets its own." Content: `<div className="g-grid-2" data-theme="light">` with two `<figure className="g-app-preview">`: `<SocialCard brand={brand} className="g-social-card" role="img" aria-label={`Social card: ${brand.tagline}`} />` + figcaption "Default"; and `<SocialCard brand={brand} eyebrow="Docs" title="Getting started with @jplimack/styles" className="g-social-card" role="img" aria-label="Social card: Getting started with @jplimack/styles" />` + `<figcaption className="g-meta">Page-specific headline</figcaption>` (the first figure's caption is `<figcaption className="g-meta">Default</figcaption>`). The test's expected name for the first uses `jplimack.tagline`.
5. `applications-icons`, title "Favicon and app icons", description "Every icon is the mark. Touch and maskable icons sit on paper with padding, because the platform crops them." Content: `<div className="g-icon-previews" data-theme="light">` with five figures, in this order:
   ```tsx
   <figure>
     <AppIcon brand={brand} size={16} role="img" aria-label={`${brand.name} favicon, 16 by 16 pixels`} />
     <figcaption className="g-meta">favicon.ico · 16 × 16</figcaption>
   </figure>
   <figure>
     <AppIcon brand={brand} size={32} role="img" aria-label={`${brand.name} favicon, 32 by 32 pixels`} />
     <figcaption className="g-meta">favicon.ico · 32 × 32</figcaption>
   </figure>
   <figure>
     <AppIcon brand={brand} size={180} padding={ICON_PADDING.touch} background="var(--jp-color-bg)" style={previewStyle(TOUCH_PREVIEW_PX)} role="img" aria-label={`${brand.name} Apple touch icon`} />
     <figcaption className="g-meta">apple-touch-icon.png · 180 × 180</figcaption>
   </figure>
   <figure>
     <AppIcon brand={brand} size={192} style={previewStyle(ANDROID_PREVIEW_PX)} role="img" aria-label={`${brand.name} Android icon`} />
     <figcaption className="g-meta">icon-192.png · 192 × 192</figcaption>
   </figure>
   <figure>
     <span className="g-maskable">
       <AppIcon brand={brand} size={512} padding={ICON_PADDING.maskable} background="var(--jp-color-bg)" style={previewStyle(MASKABLE_PREVIEW_PX)} role="img" aria-label={`${brand.name} maskable icon`} />
     </span>
     <figcaption className="g-meta">icon-maskable-512.png · 512 × 512</figcaption>
   </figure>
   ```
6. CSS: `.g-app-preview { display: grid; gap: var(--jp-space-2); margin: 0; }`, `.g-social-card { inline-size: 100%; block-size: auto; border: var(--jp-border-width) solid var(--jp-color-border); border-radius: var(--jp-radius-md); }`, `.g-icon-previews { display: flex; flex-wrap: wrap; align-items: end; gap: var(--jp-space-8); padding: var(--jp-space-6); border-radius: var(--jp-radius-lg); background: var(--jp-color-bg-subtle); color: var(--jp-color-fg); }`, `.g-icon-previews figure { display: grid; justify-items: center; gap: var(--jp-space-2); margin: 0; }`, `.g-maskable { position: relative; display: inline-flex; }`, `.g-maskable::after { content: ""; position: absolute; inset: 10%; border: var(--jp-border-width) dashed var(--jp-color-border-strong); border-radius: var(--jp-radius-full); pointer-events: none; }` (inset 10% = the 80% safe circle).
7. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-build`. Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
8. Browser check: `make gallery`, open http://localhost:5173/#/brand/applications. With the gallery in light (switch with the `ThemeToggle` in the gallery header): the two social cards are paper-coloured 1200 × 630 cards scaled to the column, the tagline and "Getting started with @jplimack/styles" in large ink type; the icon row shows the 16 px favicon at its true size with the mark still recognisable, and the maskable preview's dashed circle encloses the whole mark. Switch the gallery to dark: the page around them turns dark but both social cards and all five icon previews stay exactly as in light (paper background, ink type), because their containers carry `data-theme="light"`. With the DevTools device toolbar at 375 px wide, the two social cards stack in one column and scale down without horizontal overflow, in both schemes.
