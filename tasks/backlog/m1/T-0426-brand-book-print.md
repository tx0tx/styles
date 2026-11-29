---
id: T-0426
title: Export the whole brand book to PDF from a print view
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0052
implements: []
depends_on: [T-0410, T-0418, T-0420]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/print-page.tsx, apps/gallery/src/pages/brand/downloads-page.tsx, apps/gallery/src/app.tsx, apps/gallery/src/gallery.css, apps/gallery/src/pages/brand-routes.test.tsx, tools/e2e/brand-print.e2e.test.ts]
reuses: [T-0410, T-0420]
profile: ""
relates_to: []
derived_from: "Brand-asset plan item 'a print stylesheet for PDF export of the brand book' (decomposed parent T-0052, removed after its split)"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Anyone can save the complete brand book as a clean, light, paginated PDF with the browser's Print command.

## Out of scope
- A make target that writes the PDF file: not planned (the browser's "Save as PDF" is the export; the e2e test proves the output).
- Printing docs or component pages: the print rules hide gallery chrome everywhere, but only the brand book gets a combined view.
- Shipping the PDF in the asset zip: not planned (the zip is built before the gallery; T-0425).

## Acceptance criteria
- AC1. Given `<BrandPrintPage brand={jplimack} />`, when every `BRAND_ROUTES` loader has resolved, then the root `.g-print-book` gets `data-ready` and contains one `section.g-print-page` per route, in `BRAND_ROUTES` order, each with `aria-label` equal to that route's `label` and containing exactly one `h1`; until then it shows `Loading…` in a `role="status"` paragraph.
- AC2. Given the print view, when its "Print or save as PDF" button is clicked, then `window.print` is called once.
- AC3. Given `#/brand/print` opened in Chromium with `localStorage["jp-theme"] = "dark"` set before load and print media emulated, when computed styles are read, then `.g-sidebar`, `.g-topbar` and `.g-print-hide` have `display: none`, the root's `color-scheme` is `light`, and `body`'s background colour equals that of a probe `div` with `data-theme="light"` and `background: var(--jp-color-bg)`. Positive control: with screen media, `.g-sidebar` is displayed and `body`'s background differs from the probe's (the page really is dark).
- AC4. Given the same print-emulated page, when computed styles are read, then every `section.g-print-page` after the first has `break-before: page` and the first has `auto`, and `page.pdf({ format: "A4" })` returns a buffer starting with `%PDF-`.
- AC5. Given the Downloads page, when `BrandDownloadsPage` renders, then a `BrandSection` with id `downloads-pdf` titled "Brand book PDF" contains a link named "Open the print view" whose `href` is `#/brand/print`.
- AC6. Given `make gallery`, when `#/brand/print` is opened and Chrome's print preview (⌘P) is shown with the gallery in light and then in dark, then in both cases every sheet has a light (paper) background with dark text, colour swatches print in colour, no swatch, type specimen, do/don't pair, logo tile or table row is split across sheets, and no section heading sits alone at the bottom of a sheet.

## Cases not decided here
- A page that throws while rendering in the print view: an `ErrorBoundary` around each section shows its alert in place of that section only; decided here (no retry).
- A loader that rejects: the view stays on `Loading…` and the rejection is logged by the browser; decided here (loaders are bundled imports, so a rejection is a build bug that the T-0410 route harness already catches).
- Browsers' own headers and footers in the PDF: controlled by the print dialog, not CSS.

## Tests to write first
- AC1 — "renders every brand page for printing" — `apps/gallery/src/pages/brand-routes.test.tsx` (vitest `docs`, from T-0410) — `render(<BrandPrintPage brand={jplimack} />)`; asserts `getByRole("status")` has text `Loading…` first, then `await waitFor(() => expect(container.querySelector(".g-print-book[data-ready]")).not.toBeNull())`, `[...container.querySelectorAll("section.g-print-page")].map((section) => section.getAttribute("aria-label"))` equals `BRAND_ROUTES.map((route) => route.label)`, and each section's `querySelectorAll("h1").length` is `1` — fails before: `./brand/print-page.tsx` does not exist.
- AC2 — "prints from the button" — same file — (`userEvent` is the named import from `@testing-library/user-event`) `const print = vi.spyOn(window, "print").mockImplementation(() => {});` then `await userEvent.click(await findByRole("button", { name: "Print or save as PDF" }))`; asserts `print` was called `1` time — fails before: the module does not exist.
- AC3 — "hides gallery chrome and prints light" — `tools/e2e/brand-print.e2e.test.ts` (vitest `e2e`, `make test-e2e`) — asserts `getComputedStyle(...).display` is `"none"` for the three selectors, `getComputedStyle(document.documentElement).colorScheme` is `"light"`, and the body and probe `backgroundColor` strings are equal; with screen media first, `.g-sidebar` display is not `"none"` and the two strings differ — fails before: the route does not exist, so `[data-ready]` never appears and the wait times out.
- AC4 — "starts each brand page on a new sheet" — same file — asserts the `break-before` values (`"auto"` for index 0, `"page"` for every later section) and `(await page.pdf({ format: "A4" })).subarray(0, 5).toString("latin1")` is `"%PDF-"` — fails before: the route does not exist.
- AC5 — "links the print view from Downloads" — `brand-routes.test.tsx` — `render(<BrandDownloadsPage brand={jplimack} assets={undefined} urls={{}} />)`; asserts `getByRole("link", { name: "Open the print view" })` has attribute `href` `"#/brand/print"` and is inside `container.querySelector("#downloads-pdf")`, whose heading text is `Brand book PDF` — fails before: there is no `downloads-pdf` section.
- AC6 — browser check, recorded in the report (route, schemes and what was seen on each).

## Provides
- `apps/gallery/src/pages/brand/print-page.tsx`: `export function BrandPrintPage({ brand }: { brand: Brand }): ReactElement`, routed at `/brand/print` in `app.tsx` (not a `BRAND_ROUTES` entry, so not in the sidebar).
- Print rules in `apps/gallery/src/gallery.css` (`@page` and `@media print`), and classes `.g-print-page`, `.g-print-hide`.
- `downloads-pdf` section on the Downloads page.

## Relies on
- T-0410 — `BRAND_ROUTES` with `load()`.
- T-0410 — also `BrandRoute { path: string; label: string; description: string; load: BrandPageLoader }` and the `brand-routes.test.tsx` harness file.
- T-0418 — `BrandDownloadsPage({ brand, assets, urls }: { brand: Brand; assets: GeneratedAssets | undefined; urls: Record<string, string> })` in `apps/gallery/src/pages/brand/downloads-page.tsx`.
- Classes the print rules target, already provided: `.jp-color-swatch` (T-0400), `.jp-type-specimen` (T-0402), `.jp-do-dont` (T-0403), `.jp-clear-space` (T-0404), `.jp-asset-download` (T-0405), `.jp-brand-section__heading` (T-0406); `.g-logo-tile`, `.g-table`, `.g-page-header`, `.g-sidebar`, `.g-topbar`, `.g-editor`, `.g-skip`, `.g-shell`, `.g-content` exist in `apps/gallery/src/gallery.css` today. A selector whose class does not exist yet matches nothing and does no harm.
- T-0420 — `@playwright/test` and the `e2e` vitest project (`make test-e2e`).

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: printing is user-initiated.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold. Exemplar: T-0410 (lazy brand pages and the route harness) for the page; this is the first print stylesheet and the first gallery e2e test.

## Build notes
1. Read `apps/gallery/src/app.tsx` (`Page`, the lazy brand map from T-0410), `apps/gallery/src/pages/brand-routes.ts` (T-0410), `apps/gallery/src/ui.tsx` (`ErrorBoundary`), `apps/gallery/src/gallery.css` lines 1-130 (`.g-shell`, `.g-sidebar`, `.g-editor`, `.g-topbar`, `.g-content`), `packages/styles/src/tokens/tokens.generated.css` lines 100-110 (`[data-theme]` sets `color-scheme`).
2. `print-page.tsx`:
   ```tsx
   import type { Brand } from "@jplimack/styles/brand";
   import { Button } from "@jplimack/styles";
   import { type ComponentType, useEffect, useState } from "react";
   import { ErrorBoundary } from "../../ui.tsx";
   import { BRAND_ROUTES } from "../brand-routes.ts";

   interface LoadedPage {
     path: string;
     label: string;
     Page: ComponentType<{ brand: Brand }>;
   }

   /** Every brand-book page on one screen, for printing or saving as PDF. */
   export function BrandPrintPage({ brand }: { brand: Brand }) {
     const [pages, setPages] = useState<LoadedPage[]>();
     useEffect(() => {
       let live = true;
       void Promise.all(
         BRAND_ROUTES.map(async (route) => ({ path: route.path, label: route.label, Page: await route.load() })),
       ).then((loaded) => {
         if (live) setPages(loaded);
       });
       return () => {
         live = false;
       };
     }, []);
     return (
       <div className="g-print-book" data-ready={pages ? "" : undefined}>
         <p className="g-print-hide g-actions">
           Choose "Save as PDF" in the print dialog.{" "}
           <Button size="sm" onClick={() => window.print()}>
             Print or save as PDF
           </Button>
         </p>
         {pages ? (
           pages.map(({ path, label, Page }) => (
             <section key={path} className="g-print-page" aria-label={label}>
               <ErrorBoundary>
                 <Page brand={brand} />
               </ErrorBoundary>
             </section>
           ))
         ) : (
           <p className="g-meta" role="status">
             Loading…
           </p>
         )}
       </div>
     );
   }
   ```
   (The `Loading…` text is the literal status message, matching `PageLoading` from T-0351.)
3. `app.tsx`: `const BrandPrintPage = lazy(() => import("./pages/brand/print-page.tsx").then((module) => ({ default: module.BrandPrintPage })));` and, in `Page`, `if (route === "/brand/print") return <BrandPrintPage brand={brand} />;` immediately before the brand-route lookup. It is not added to `BRAND_PAGES`, so it is not in the sidebar.
4. Downloads page (`BrandDownloadsPage` in `downloads-page.tsx`): append, after its last existing section, `<BrandSection id="downloads-pdf" title="Brand book PDF" description="Every page of this book on A4, light, ready to share."><p><a href={href("/brand/print")}>Open the print view</a>, then choose Save as PDF.</p></BrandSection>` (import `href` from `../../router.ts`).
5. `gallery.css`, at the end:
   ```css
   @page {
     size: A4;
     margin: 16mm;
   }

   @media print {
     :root,
     :root[data-theme] {
       color-scheme: light;
     }
     html {
       print-color-adjust: exact;
     }
     .g-sidebar,
     .g-topbar,
     .g-editor,
     .g-skip,
     .g-print-hide {
       display: none;
     }
     .g-shell,
     .g-shell[data-editor-open] {
       display: block;
     }
     .g-content {
       max-width: none;
       padding: 0;
     }
     .g-print-page + .g-print-page {
       break-before: page;
     }
     .jp-brand-section__heading,
     .g-page-header {
       break-after: avoid;
     }
     .jp-color-swatch,
     .jp-type-specimen,
     .jp-do-dont,
     .jp-clear-space,
     .jp-asset-download,
     .g-logo-tile,
     .g-table tr,
     figure {
       break-inside: avoid;
     }
   }
   ```
   Gallery CSS is unlayered, so `color-scheme: light` beats the library's layered `[data-theme="dark"]` rule on the root without `!important`; nested `data-theme="dark"` tiles keep their dark demo.
6. e2e test `tools/e2e/brand-print.e2e.test.ts`. `beforeAll`: `server = await createServer({ configFile: join(ROOT, "apps/gallery/vite.config.ts"), root: join(ROOT, "apps/gallery"), logLevel: "error", server: { host: "127.0.0.1", port: 0, strictPort: false } }); await server.listen(); const base = server.resolvedUrls?.local[0]; if (!base) throw new Error("gallery dev server has no URL");` and `browser = await chromium.launch()`; `afterAll` closes both. Each test: `const context = await browser.newContext(); await context.addInitScript(() => localStorage.setItem("jp-theme", "dark")); const page = await context.newPage(); await page.goto(`${base}#/brand/print`); await page.locator("[data-ready]").waitFor();`. The probe: `await page.evaluate(() => { const probe = document.createElement("div"); probe.id = "probe"; probe.dataset.theme = "light"; probe.style.background = "var(--jp-color-bg)"; document.body.append(probe); });`, then read both colours in one call: `await page.evaluate(() => { const probe = document.getElementById("probe"); if (!probe) throw new Error("no probe"); return [getComputedStyle(document.body).backgroundColor, getComputedStyle(probe).backgroundColor]; })`. Read screen values first (positive control), then `await page.emulateMedia({ media: "print" })` and read again. Comparing computed strings avoids converting oklch to hex: Chromium serialises both the same way. Imports: `createServer` from `vite`, `ROOT` from `../lib.ts`, `type Browser, chromium` from `@playwright/test`. `make test-e2e` runs `build` first, which the dev server needs for fonts.
7. Gates: `make typecheck`, `make test`, `make test-e2e` (unsandboxed), `make gallery-build`, `make lint` (unsandboxed). When an unsandboxed run is refused, report AC3 and AC4 as not run.
8. Browser check as AC6: Chrome, `make gallery`, `#/brand/print`; set the gallery to light with the topbar theme toggle, press ⌘P and page through the preview; then set it to dark and repeat. Record for each scheme: sheet background (expected: paper, light), text colour (dark), whether swatch chips are coloured, and any element split across a sheet edge.
