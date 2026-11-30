---
id: T-0426
title: Export the whole brand book to PDF from a print view
kind: feature
state: done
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
touches: [apps/gallery/src/pages/brand/print-page.tsx, apps/gallery/src/pages/brand/print-page.test.tsx, apps/gallery/src/pages/brand/downloads-page.tsx, apps/gallery/src/pages/brand/downloads-page.test.tsx, apps/gallery/src/app.tsx, apps/gallery/src/gallery.css, tools/e2e/brand-print.e2e.test.ts]
reuses: [T-0410, T-0420]
profile: ""
relates_to: []
derived_from: "Brand-asset plan item 'a print stylesheet for PDF export of the brand book' (decomposed parent T-0052, removed after its split)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0410, T-0420]
---

## Outcome
Anyone can save the complete brand book as a clean, light, paginated PDF with the browser's Print command.

## Out of scope
- A make target that writes the PDF file: not planned (the browser's "Save as PDF" is the export; the e2e test proves the output).
- Printing docs or component pages: the print rules hide gallery chrome everywhere, but only the brand book gets a combined view.
- Shipping the PDF in the asset zip: not planned (the zip is built before the gallery; T-0425).
- Checking Chrome's print preview by eye (split swatches, orphaned headings): not planned (the owner stopped manual browser checks on 2026-11-30); the `break-inside`/`break-after` rules are written in Build notes and AC3–AC4 check the print media automatically.

## Acceptance criteria
- AC1. Given `<BrandPrintPage brand={jplimack} />` inside `ThemeEditorProvider`, when every `BRAND_ROUTES` loader has resolved, then the root `.g-print-book` gets `data-ready` and contains one `section.g-print-page` per route, in `BRAND_ROUTES` order, each with `aria-label` equal to that route's `label` and containing exactly one `h1`; until then it shows `Loading…` in a `role="status"` paragraph.
- AC2. Given the print view, when its "Print or save as PDF" button is clicked, then `window.print` is called once.
- AC3. Given `#/brand/print` opened in Chromium with `localStorage["jp-theme"] = "dark"` set before load and print media emulated, when computed styles are read, then `.g-sidebar`, `.g-topbar` and `.g-print-hide` have `display: none`, the root's `color-scheme` is `light`, and `body`'s background colour equals that of a probe `div` with `data-theme="light"` and `background: var(--jp-color-bg)`. Positive control: with screen media, `.g-sidebar` is displayed and `body`'s background differs from the probe's (the page really is dark).
- AC4. Given the same print-emulated page, when computed styles are read, then every `section.g-print-page` after the first has `break-before: page` and the first has `auto`, and `page.pdf({ format: "A4" })` returns a buffer starting with `%PDF-`.
- AC5. Given the Downloads page, when `BrandDownloadsPage` renders, then a `BrandSection` with id `downloads-pdf` titled "Brand book PDF" contains a link named "Open the print view" whose `href` is `#/brand/print`.

## Cases not decided here
- A page that throws while rendering in the print view: an `ErrorBoundary` around each section shows its alert in place of that section only; decided here (no retry).
- A loader that rejects: the view stays on `Loading…` and the rejection is logged by the browser; decided here (loaders are bundled imports, so a rejection is a build bug that the T-0410 route harness already catches).
- Browsers' own headers and footers in the PDF: controlled by the print dialog, not CSS.

## Tests to write first
- AC1 — "renders every brand page for printing" (write this one first) — `apps/gallery/src/pages/brand/print-page.test.tsx` (new, vitest `docs`, full content in Build notes step 2) — renders `<ThemeEditorProvider><BrandPrintPage brand={jplimack} /></ThemeEditorProvider>` (the Logo, Colour and Downloads pages call `useThemeEditor`, which throws outside the provider); asserts `screen.getByRole("status").textContent` is `"Loading…"`, then `waitFor` (15 s) `.g-print-book[data-ready]`, the sections' `aria-label`s equal `BRAND_ROUTES.map((route) => route.label)` and each has 1 `h1` — fails before: `Failed to resolve import "./print-page.tsx"`.
- AC2 — "prints from the button" — same file — `vi.spyOn(window, "print").mockImplementation(() => {})`, `await userEvent.click(await screen.findByRole("button", { name: "Print or save as PDF" }))`; asserts the spy was called 1 time — fails before: same import failure.
- AC3 — "hides gallery chrome and prints light" — `tools/e2e/brand-print.e2e.test.ts` (new, vitest `e2e`, `make test-e2e FILTER=brand-print`, full content in Build notes step 7) — with screen media first asserts `.g-sidebar` display is not `"none"` and the body and probe `backgroundColor` strings differ; after `page.emulateMedia({ media: "print" })` asserts the three displays equal `["none", "none", "none"]`, `getComputedStyle(document.documentElement).colorScheme` is `"light"` and the two strings are equal — fails before: without the route `[data-ready]` never appears (`TimeoutError: locator.waitFor: Timeout 30000ms exceeded`, seen in pre-flight).
- AC4 — "starts each brand page on a new sheet" — same file — asserts more than one section, `breakBefore` values `"auto"` for index 0 and `"page"` for every later one, and `(await page.pdf({ format: "A4" })).subarray(0, 5).toString("latin1")` is `"%PDF-"` — fails before: the same timeout.
- AC5 — "links the print view from Downloads" — appended to `apps/gallery/src/pages/brand/downloads-page.test.tsx` (T-0418's; Build notes step 3) — renders the page with `assets` undefined and `urls` `{}`; asserts `#downloads-pdf` text is `"Brand book PDF"` and the section's link named "Open the print view" has `href` `"#/brand/print"` — fails before: `Error: no section downloads-pdf`.

## Provides
- `apps/gallery/src/pages/brand/print-page.tsx`: `export function BrandPrintPage({ brand }: { brand: Brand })` (return type inferred), routed at `/brand/print` in `app.tsx` (not a `BRAND_ROUTES` entry, so not in the sidebar).
- Print rules in `apps/gallery/src/gallery.css` (`@page` and `@media print`), and classes `.g-print-book`, `.g-print-page`, `.g-print-hide`.
- `downloads-pdf` section on the Downloads page.

## Relies on
- T-0410 — `BRAND_ROUTES: readonly BrandRoute[]` with `BrandRoute { path: string; label: string; description: string; load: BrandPageLoader }` in `apps/gallery/src/pages/brand-routes.ts`.
- T-0418 — `BrandDownloadsPage({ brand, assets, urls }: { brand: Brand; assets: GeneratedAssets | undefined; urls: Record<string, string> })` in `apps/gallery/src/pages/brand/downloads-page.tsx`, whose last element is the `downloads-generated` `BrandSection`, and its test file `apps/gallery/src/pages/brand/downloads-page.test.tsx` with the `section(assets, urls, id)` helper.
- Classes the print rules target, all present on main: `.jp-color-swatch` (T-0400), `.jp-type-specimen` (T-0402), `.jp-do-dont` (T-0403), `.jp-clear-space` (T-0404), `.jp-asset-download` (T-0405), `.jp-brand-section__heading` (T-0406); `.g-logo-tile`, `.g-table`, `.g-page-header`, `.g-sidebar`, `.g-topbar`, `.g-editor`, `.g-skip`, `.g-shell`, `.g-content` in `apps/gallery/src/gallery.css`.
- T-0420 — `@playwright/test` and the `e2e` vitest project (`make test-e2e`, which runs `build` and `playwright-install` first).

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: printing is user-initiated.
- Eval gate: None: not applicable. `make gallery-budget` must still pass: with T-0416, T-0418 and this task, pre-flight measured initial JS 153,501 / 160,000 B and CSS 44,023 / 60,000 B gzipped.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 11 plus T-0416 and T-0418 as now written: the build notes below were applied as written, each test failed before the work with the reason given (AC3/AC4 by removing the route line), then `make typecheck`, `make test` (159 files, 2672 tests), `make test-e2e` (3 files, 13 tests, unsandboxed), `make gallery-budget` (unsandboxed) and `make lint` (after `make fmt`, which re-wraps one line of the e2e file) passed. Corrected here: the print view must be rendered inside `ThemeEditorProvider` in tests, or the Logo, Colour and Downloads pages throw and the h1 count fails; tests moved out of `brand-routes.test.tsx` into `print-page.test.tsx` and T-0418's `downloads-page.test.tsx`; the `Button` import is sorted before the `/brand` type import (Biome); the manual print-preview criterion (old AC6) was dropped by the owner. Exemplar: T-0410 (lazy brand pages and the route harness) for the page and `tools/e2e/brand-assets.e2e.test.ts` (T-0423) for a Playwright suite; this is the first print stylesheet and the first e2e test that serves the gallery.

## Build notes
1. Read `apps/gallery/src/app.tsx` (`Page`, `BRAND_PAGE_COMPONENTS`), `apps/gallery/src/pages/brand-routes.ts`, `apps/gallery/src/ui.tsx` (`ErrorBoundary`), `apps/gallery/src/router.ts` (`href`), `apps/gallery/src/pages/brand/downloads-page.tsx` and its test file (T-0418), `apps/gallery/src/gallery.css` lines 1-170 (`.g-shell`, `.g-sidebar`, `.g-editor`, `.g-topbar`, `.g-content`), `packages/styles/src/tokens/tokens.generated.css` lines 100-112 (`[data-theme]` sets `color-scheme`; `--jp-color-bg` is a `light-dark()` value), and `tools/e2e/brand-assets.e2e.test.ts`.
2. Create `apps/gallery/src/pages/brand/print-page.test.tsx`:
   ```tsx
   import { jplimack } from "@styles-src/brand/jplimack.ts";
   import { render, screen, waitFor } from "@testing-library/react";
   import { userEvent } from "@testing-library/user-event";
   import { afterEach, describe, expect, it, vi } from "vitest";
   import { ThemeEditorProvider } from "../../theme-state.tsx";
   import { BRAND_ROUTES } from "../brand-routes.ts";
   import { BrandPrintPage } from "./print-page.tsx";

   /** Every brand page module loads through dynamic import; the first load takes seconds in jsdom. */
   const LOAD_TIMEOUT_MS = 15_000;

   function renderPrintPage(): HTMLElement {
     return render(
       <ThemeEditorProvider>
         <BrandPrintPage brand={jplimack} />
       </ThemeEditorProvider>,
     ).container;
   }

   afterEach(() => {
     vi.restoreAllMocks();
   });

   describe("brand print view", () => {
     it(
       "renders every brand page for printing",
       async () => {
         const container = renderPrintPage();
         expect(screen.getByRole("status").textContent).toBe("Loading…");
         await waitFor(
           () => expect(container.querySelector(".g-print-book[data-ready]")).not.toBeNull(),
           { timeout: LOAD_TIMEOUT_MS },
         );
         const sections = Array.from(container.querySelectorAll("section.g-print-page"));
         expect(sections.map((section) => section.getAttribute("aria-label"))).toEqual(
           BRAND_ROUTES.map((route) => route.label),
         );
         for (const section of sections) expect(section.querySelectorAll("h1")).toHaveLength(1);
       },
       LOAD_TIMEOUT_MS + 5_000,
     );

     it("prints from the button", async () => {
       const print = vi.spyOn(window, "print").mockImplementation(() => {});
       renderPrintPage();
       await userEvent.click(await screen.findByRole("button", { name: "Print or save as PDF" }));
       expect(print).toHaveBeenCalledTimes(1);
     });
   });
   ```
3. In `apps/gallery/src/pages/brand/downloads-page.test.tsx`, change `import { render } from "@testing-library/react";` to `import { render, within } from "@testing-library/react";` and append at the end of the file:
   ```tsx

   describe("downloads page PDF link", () => {
     it("links the print view from Downloads", () => {
       const pdf = section(undefined, {}, "downloads-pdf");
       expect(pdf.querySelector("#downloads-pdf")?.textContent).toBe("Brand book PDF");
       expect(
         within(pdf as HTMLElement)
           .getByRole("link", { name: "Open the print view" })
           .getAttribute("href"),
       ).toBe("#/brand/print");
     });
   });
   ```
   Then run `make -o node_modules/.install-stamp test FILTER="print-page downloads-page"`: expect the import failure for `print-page.test.tsx` and `Error: no section downloads-pdf` for the new downloads test. (A pnpm "ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK" warning in the sandbox is harmless.)
4. Create `apps/gallery/src/pages/brand/print-page.tsx` (the `Loading…` text matches `PageLoading` in `app.tsx`):
   ```tsx
   import { Button } from "@jplimack/styles";
   import type { Brand } from "@jplimack/styles/brand";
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
         BRAND_ROUTES.map(async (route) => ({
           path: route.path,
           label: route.label,
           Page: await route.load(),
         })),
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
5. `apps/gallery/src/app.tsx`: insert, immediately before `const ComponentRoute = lazy(() =>`,
   ```tsx
   const BrandPrintPage = lazy(() =>
     import("./pages/brand/print-page.tsx").then((module) => ({ default: module.BrandPrintPage })),
   );
   ```
   and in `Page`, immediately before `  const BrandPage = BRAND_PAGE_COMPONENTS.get(path);`, insert `  if (path === "/brand/print") return <BrandPrintPage brand={brand} />;`. It is not added to `BRAND_PAGES`, so it is not in the sidebar.
6. `apps/gallery/src/pages/brand/downloads-page.tsx`: add `import { href } from "../../router.ts";` after the `../../logo-svg.ts` import, and insert between the closing `</BrandSection>` of `downloads-generated` and `</article>`:
   ```tsx
         <BrandSection
           id="downloads-pdf"
           title="Brand book PDF"
           description="Every page of this book on A4, light, ready to share."
         >
           <p>
             <a href={href("/brand/print")}>Open the print view</a>, then choose Save as PDF.
           </p>
         </BrandSection>
   ```
   Run `make -o node_modules/.install-stamp test FILTER="print-page downloads-page"` again: both files pass.
7. Append to the end of `apps/gallery/src/gallery.css` (gallery CSS is unlayered, so `color-scheme: light` beats the library's layered `[data-theme="dark"]` rule on the root without `!important`, and `--jp-color-bg`'s `light-dark()` then resolves light; nested `data-theme="dark"` tiles keep their dark demo):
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
   Then create `tools/e2e/brand-print.e2e.test.ts` (Chromium reads both colours as computed strings, so no oklch-to-hex conversion is needed; the dev server is started on a free port by Vite's `createServer`):
   ```ts
   import { join } from "node:path";
   import { type Browser, chromium, type Page } from "@playwright/test";
   import { createServer, type ViteDevServer } from "vite";
   import { afterAll, beforeAll, describe, expect, it } from "vitest";
   import { ROOT } from "../lib.ts";

   let server: ViteDevServer;
   let browser: Browser;
   let base: string;

   async function openPrintView(): Promise<Page> {
     const context = await browser.newContext();
     await context.addInitScript(() => localStorage.setItem("jp-theme", "dark"));
     const page = await context.newPage();
     await page.goto(`${base}#/brand/print`);
     await page.locator("[data-ready]").waitFor();
     return page;
   }

   async function backgrounds(page: Page): Promise<[body: string, probe: string]> {
     return page.evaluate(() => {
       const probe = document.getElementById("probe");
       if (!probe) throw new Error("no probe");
       return [
         getComputedStyle(document.body).backgroundColor,
         getComputedStyle(probe).backgroundColor,
       ];
     });
   }

   beforeAll(async () => {
     server = await createServer({
       configFile: join(ROOT, "apps/gallery/vite.config.ts"),
       root: join(ROOT, "apps/gallery"),
       logLevel: "error",
       server: { host: "127.0.0.1", port: 0, strictPort: false },
     });
     await server.listen();
     const url = server.resolvedUrls?.local[0];
     if (!url) throw new Error("gallery dev server has no URL");
     base = url;
     browser = await chromium.launch();
   });

   afterAll(async () => {
     await browser?.close();
     await server?.close();
   });

   describe("brand book print view", () => {
     it("hides gallery chrome and prints light", async () => {
       const page = await openPrintView();
       await page.evaluate(() => {
         const probe = document.createElement("div");
         probe.id = "probe";
         probe.dataset.theme = "light";
         probe.style.background = "var(--jp-color-bg)";
         document.body.append(probe);
       });
       const sidebarDisplay = () =>
         page.evaluate(() => {
           const sidebar = document.querySelector(".g-sidebar");
           if (!sidebar) throw new Error("no .g-sidebar");
           return getComputedStyle(sidebar).display;
         });
       expect(await sidebarDisplay()).not.toBe("none");
       const [screenBody, screenProbe] = await backgrounds(page);
       expect(screenBody).not.toBe(screenProbe);

       await page.emulateMedia({ media: "print" });
       expect(
         await page.evaluate(() =>
           [".g-sidebar", ".g-topbar", ".g-print-hide"].map((selector) => {
             const element = document.querySelector(selector);
             if (!element) throw new Error(`no ${selector}`);
             return getComputedStyle(element).display;
           }),
         ),
       ).toEqual(["none", "none", "none"]);
       expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
         "light",
       );
       const [printBody, printProbe] = await backgrounds(page);
       expect(printBody).toBe(printProbe);
     });

     it("starts each brand page on a new sheet", async () => {
       const page = await openPrintView();
       await page.emulateMedia({ media: "print" });
       const breaks = await page.evaluate(() =>
         Array.from(
           document.querySelectorAll("section.g-print-page"),
           (section) => getComputedStyle(section).breakBefore,
         ),
       );
       expect(breaks.length).toBeGreaterThan(1);
       expect(breaks).toEqual(breaks.map((_, index) => (index === 0 ? "auto" : "page")));
       expect((await page.pdf({ format: "A4" })).subarray(0, 5).toString("latin1")).toBe("%PDF-");
     });
   });
   ```
8. Gates: `make -o node_modules/.install-stamp typecheck` and `make -o node_modules/.install-stamp test` (sandboxed); then, unsandboxed (Chromium does not launch in the sandbox), `make -o node_modules/.install-stamp test-e2e` and `make -o node_modules/.install-stamp gallery-budget` (it runs `brand-assets`, T-0418); then, unsandboxed, `make fmt` followed by `make lint`. If an unsandboxed run is refused, report AC3, AC4, the budget and lint as not run.

## Evidence
- Built by a Sonnet builder from this specification, commit 00bf565, 2026-11-30.
- `make test-e2e`: 13 passed, including the print layout and PDF checks (AC3, AC4).
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2678 passed. `make test-react18`: 2678 passed. `make pack-check`: pass. `make test-consumers`: 3 built. `make mcp-inspect`: stdio and http. `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 153,518 / 160,000 JS. `make generate-check`: pass.
