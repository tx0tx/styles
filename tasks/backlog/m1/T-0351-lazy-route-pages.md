---
id: T-0351
title: Load each gallery page on demand
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0042
implements: []
depends_on: [T-0305, T-0438]
awaits: []
lanes: []
touches: [apps/gallery/src/app.tsx, apps/gallery/src/main.tsx, apps/gallery/src/favicon.ts, apps/gallery/src/logo-svg.ts, apps/gallery/src/pages/brand-pages.tsx, apps/gallery/src/docs/recipe-routes.ts, apps/gallery/src/docs/recipes-page.tsx, apps/gallery/src/docs/recipes-page.test.tsx, apps/gallery/src/app.test.tsx, apps/gallery/src/app-chunk-error.test.tsx, vitest.config.ts, tools/gallery-budget.ts]
reuses: [T-0438]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0042-gallery-code-split.md (draft): 'split component pages, docs, brand book and the theme picker with React.lazy'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0305, T-0438]
---

## Outcome
Opening the gallery downloads only the shell and the page being viewed, not every page's code.

## Out of scope
- Component examples, which still load eagerly inside the component page chunk: T-0352.
- The full manifest, which the shell still imports for the sidebar and routing: T-0353.
- The search palette and landing page (they arrive lazy from the start): T-0372, T-0374.
- Visual changes: none intended; the only new UI is a one-line loading status while a page chunk
  downloads. No browser or screenshot check is run (the owner stopped browser testing); AC3 and AC4
  are jsdom tests.

## Acceptance criteria
- AC1. Given `GALLERY_RULES.lazyChunks` set to the twelve names `getting-started-page`,
  `project-page`, `theming-page`, `examples-page`, `mcp-page`, `recipes-page`, `brand-pages`,
  `tokens-page`, `component-page`, `theme-picker-page`, `theme-editor`, `favicon`, and
  `GALLERY_RULES.forbiddenInInitial` set to `"renderToStaticMarkup"` and
  `"Whole pages built only from library components"`, when `make gallery-budget` runs, then it exits
  0. Positive control: with those rules and the page imports still static (the tree before steps
  3–7), the same command exits 2 (the script exits 1; make prints `Error 1`) and prints fourteen
  `error:` lines: `error: lazy chunk <name> was not emitted` for each of the twelve names, then
  `error: initial JavaScript contains "renderToStaticMarkup"` and
  `error: initial JavaScript contains "Whole pages built only from library components"`
  (observed on the pre-flight copy).
- AC2. Given the change, when `make gallery-budget` runs, then the printed
  `initial JavaScript: <n>` is lower than the before figure of Measurement (909,463), and
  `GALLERY_RULES.initialJs` equals the ratchet of `<n>` (T-0437 Build notes 7: round up to the next
  multiple of 10,000, add 10,000; 330,045 on the pre-flight copy gives `350_000`).
  `GALLERY_RULES.initialCss` is the ratchet of the printed CSS figure (43,247 gives `60_000`, unchanged).
- AC3. Given `App` rendered in jsdom at each route in `PAGE_TITLES` (Build notes 9: the six docs
  routes, `#/docs/recipes/settings`, `#/theme-picker`, the six brand routes, `#/foundations/tokens`,
  and the first component of each of the 13 categories in `CATEGORIES`), when the page module
  resolves, then `#main` contains an `h1` whose accessible name is the page's title; and on the
  first render of `#/docs/getting-started`, `#main` shows a `role="status"` element with text
  `Loading…` that is gone once the `h1` appears. Opening the theme editor renders the
  `aside` named "Theme editor".
- AC4. Given the component page module fails to load (its import rejects), when `#/components/button`
  is rendered, then `#main` shows the `ErrorBoundary` notice (`role="alert"`, text starting
  `This preview failed to render:`), and clicking the sidebar link "Getting started" then shows the
  `h1` "Getting started".

## Cases not decided here
None: the inputs are routes; AC3 covers one route of every page module and every component
category; unknown routes keep the existing "Page not found" branch, which is not lazy and is
unchanged.

## Tests to write first
- AC1 — set `lazyChunks` and `forbiddenInInitial` in `tools/gallery-budget.ts` first (Build notes 2),
  then `make gallery-budget` — fails with the fourteen `error:` lines quoted in AC1 because the
  pages are imported statically; exits 0 after step 7.
- AC2 — `make gallery-budget` after step 7 prints `ok   initial JavaScript: <n> / 920000 bytes gzipped`
  with `<n>` below 909,463; set `initialJs` to the ratchet of `<n>` and rerun (exit 0) — fails before
  because `initialJs` still holds T-0438's `920_000`, not the ratchet of the new figure. The report
  quotes both figures.
- AC3 — `apps/gallery/src/app.test.tsx` (vitest project `docs`), 30 tests:
  `shows a loading status until the page module arrives` asserts
  `within(main).getByRole("status").textContent` is `"Loading…"`, then the found `h1`'s
  `textContent` is `"Getting started"`, then `within(main).queryByText("Loading…")` is `null`;
  `renders %s with its title` (28 rows) asserts `findAllByRole("heading", { level: 1, name: title })`
  resolves to at least one element; `opens the theme editor on demand` asserts
  `findByRole("complementary", { name: "Theme editor" })` resolves. Before the change the loading
  test fails with `Unable to find an accessible element with the role "status"` (the pages render
  synchronously, there is no Suspense fallback); the 29 others pass before and after (regression
  guard proving each page module still exports the same component). Observed on the pre-flight copy.
- AC4 — `apps/gallery/src/app-chunk-error.test.tsx` (project `docs`), one test
  `shows the error notice when a page chunk fails to load and keeps navigation working`: mocks
  `./pages/component-page.tsx` with a factory that throws, asserts the alert's `textContent` starts
  with `"This preview failed to render:"` and that the `h1` named `"Getting started"` appears after
  the link click — fails before because `app.tsx` imports the page statically, so loading `app.tsx`
  itself throws (`[vitest] There was an error when mocking a module`, observed) and no test runs.
- Regression guards that must still pass: `apps/gallery/src/docs/pages.test.tsx`,
  `apps/gallery/src/pages/brand-pages.test.tsx` and `apps/gallery/src/docs/recipes-page.test.tsx`
  (the last with only its `findRecipe` import changed, step 5).

## Provides
- Every page module is loaded through `React.lazy` from `apps/gallery/src/app.tsx` with the pattern
  `lazy(() => import("<module>").then((module) => ({ default: module.<Export> })))`; later page tasks
  (T-0353, T-0372, T-0374) follow it.
- `apps/gallery/src/logo-svg.ts`: `export function logoSvg(logo: BrandLogo, palette: LogoPalette): string`
  (moved from `brand-pages.tsx`, same body).
- `apps/gallery/src/favicon.ts`: `export function setFavicon(): void` (moved from `main.tsx`, same body).
- `apps/gallery/src/docs/recipe-routes.ts`:
  `export function findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined` (moved
  from `recipes-page.tsx` with its `RECIPE_ROUTE` constant, same body).
- `PageLoading` in `app.tsx`: a `<p className="g-meta" role="status">Loading…</p>`, used as every
  page's Suspense fallback.
- The docs vitest project resolves `virtual:jp-manifest` to `packages/styles/manifest.generated.json`,
  so tests can render `App`; `apps/gallery/src/app.test.tsx` with its `PAGE_TITLES` table, which
  later page tasks extend.
- `GALLERY_RULES` with the twelve `lazyChunks`, the two `forbiddenInInitial` markers and
  `initialJs: 350_000` (AC1, AC2).

## Relies on
- T-0305 — `RecipesIndexPage({ recipes }: { recipes: RecipeDoc[] })`,
  `RecipePage({ recipe, previewWidth }: { recipe: RecipeDoc; previewWidth: string })` and
  `findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined` in
  `apps/gallery/src/docs/recipes-page.tsx`, rendered from `Page` in `app.tsx` for `/docs/recipes`
  and `/docs/recipes/<slug>`; this task makes the two pages lazy and moves `findRecipe` out so
  routing does not pull the page module into the first load.
- T-0438 — `tools/gallery-budget.ts` `GALLERY_RULES.lazyChunks` and
  `GALLERY_RULES.forbiddenInInitial` (each a `string[]`), checked by
  `checkGallery(html, assets, rules)` in `tools/initial-assets.ts` with the messages
  `lazy chunk ${prefix} was not emitted` and `initial JavaScript contains "${marker}"`, the
  `gallery-budget` make target, and the ratchet rule (T-0437 Build notes 7).

## Contract
None: gallery-internal; nothing published changes.

## Measurement
- Benchmark: gallery initial JavaScript, fixture `apps/gallery/dist` from `make gallery-budget`.
  Before: `ok   initial JavaScript: 909463 / 920000 bytes gzipped` and
  `ok   initial CSS: 44353 / 60000 bytes gzipped` (`make gallery-budget` on main at aeed1db).
  After, on the pre-flight copy: 330,045 JS and 43,247 CSS, so `initialJs: 350_000` and
  `initialCss: 60_000`; provisional pending D-025. The builder re-measures with
  `make gallery-budget` (Build notes 1 and 8) and applies the rule to its own figures.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None: uses the built gallery and the generated manifest.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-29 on a scratch copy of main at aeed1db: Build notes 2–8 applied verbatim.
Results: the AC1 positive control printed exactly the fourteen errors; after the change Vite 8
emitted one chunk per name (`brand-pages-*.js` once for all six brand pages; `logo-svg-*.js` as
its own chunk) and `make gallery-budget` printed 330,045 / 43,247 and exited 0 with `350_000`;
`make typecheck` and `make test` passed (130 files, 2501 tests); Biome reported no new finding.
The new tests' before state was confirmed on the original source. Changes from the earlier draft:
the browser checks (screenshots, network throttling, request blocking) were replaced by the jsdom
tests AC3 and AC4, which need the `virtual:jp-manifest` alias (`vi.mock` cannot mock an unresolvable
id; observed); `forbiddenInInitial` markers were added; `recipes-page.test.tsx` keeps importing the
pages from `./recipes-page.tsx`. Not run: `make lint` (needs an unsandboxed run). Executor: sonnet.

## Build notes
1. Run `make gallery-budget` and write down the printed `initial JavaScript: <n>` and
   `initial CSS: <n>` figures (the "before" for AC2; 909,463 and 44,353 at aeed1db).
2. In `tools/gallery-budget.ts`, replace `lazyChunks: [],` and `forbiddenInInitial: [],` with:
   ```ts
     lazyChunks: [
       "getting-started-page",
       "project-page",
       "theming-page",
       "examples-page",
       "mcp-page",
       "recipes-page",
       "brand-pages",
       "tokens-page",
       "component-page",
       "theme-picker-page",
       "theme-editor",
       "favicon",
     ],
     forbiddenInInitial: ["renderToStaticMarkup", "Whole pages built only from library components"],
   ```
   Run `make gallery-budget`: it must exit 2 with the fourteen `error:` lines of AC1.
   `renderToStaticMarkup` marks `react-dom/server` (pulled in by `logoSvg`); the sentence is the
   recipes index lead, which marks the recipes page and its eagerly globbed recipes.
3. Create `apps/gallery/src/logo-svg.ts`:
   ```ts
   import type { BrandLogo, LogoPalette } from "@jplimack/styles/brand";
   import { createElement } from "react";
   import { renderToStaticMarkup } from "react-dom/server";

   export function logoSvg(logo: BrandLogo, palette: LogoPalette): string {
     return renderToStaticMarkup(createElement(logo.Artwork, { palette }));
   }
   ```
   In `apps/gallery/src/pages/brand-pages.tsx`: delete the three-line `export function logoSvg(logo: BrandLogo, palette: LogoPalette): string {` block
   and the blank line after it; delete `import { renderToStaticMarkup } from "react-dom/server";`;
   change `import type { Brand, BrandLogo, LogoPalette } from "@jplimack/styles/brand";` to
   `import type { Brand, LogoPalette } from "@jplimack/styles/brand";`; add
   `import { logoSvg } from "../logo-svg.ts";` directly before
   `import { useThemeEditor } from "../theme-state.tsx";`. Keep `createElement` in the `react`
   import (the logo page still uses it).
4. Create `apps/gallery/src/favicon.ts`:
   ```ts
   import { jplimack } from "@jplimack/styles/brand";
   import { oklchToHex } from "@styles-src/theme/color.ts";
   import { resolveSemantic } from "@styles-src/theme/resolve.ts";
   import { logoSvg } from "./logo-svg.ts";

   /** The favicon is the brand mark, rendered from the same artwork as everything else. */
   export function setFavicon(): void {
     const mark = jplimack.logos.find((logo) => logo.variant === "mark");
     if (!mark) return;
     const palette = {
       accent: oklchToHex(resolveSemantic("accent", "light")),
       onAccent: oklchToHex(resolveSemantic("accent-fg", "light")),
       ink: oklchToHex(resolveSemantic("fg", "light")),
     };
     const svg = logoSvg(mark, palette);
     const link = document.createElement("link");
     link.rel = "icon";
     link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
     document.head.append(link);
   }
   ```
   Replace `apps/gallery/src/main.tsx` with:
   ```tsx
   import "@jplimack/styles/fonts/inter-tight.css";
   import "@fontsource-variable/jetbrains-mono/wght.css";
   import "@jplimack/styles/styles.css";
   import "./gallery.css";
   import { ThemeProvider } from "@jplimack/styles";
   import { StrictMode } from "react";
   import { createRoot } from "react-dom/client";
   import { App } from "./app.tsx";
   import { ThemeEditorProvider } from "./theme-state.tsx";

   const root = document.getElementById("root");
   if (!root) throw new Error("missing #root element");
   createRoot(root).render(
     <StrictMode>
       <ThemeProvider>
         <ThemeEditorProvider>
           <App />
         </ThemeEditorProvider>
       </ThemeProvider>
     </StrictMode>,
   );
   void import("./favicon.ts").then(({ setFavicon }) => setFavicon());
   ```
5. Create `apps/gallery/src/docs/recipe-routes.ts`:
   ```ts
   import type { RecipeDoc } from "@jplimack/styles";

   const RECIPE_ROUTE = /^\/docs\/recipes\/([a-z0-9-]+)$/;

   export function findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined {
     const slug = RECIPE_ROUTE.exec(route)?.[1];
     return recipes.find((recipe) => recipe.slug === slug);
   }
   ```
   In `apps/gallery/src/docs/recipes-page.tsx` delete the `const RECIPE_ROUTE = /^\/docs\/recipes\/([a-z0-9-]+)$/;` line and the
   four-line `export function findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined {` block, each with the blank line after it. In
   `apps/gallery/src/docs/recipes-page.test.tsx` replace
   `import { findRecipe, RecipePage, RecipesIndexPage } from "./recipes-page.tsx";` with the two lines
   `import { findRecipe } from "./recipe-routes.ts";` and
   `import { RecipePage, RecipesIndexPage } from "./recipes-page.tsx";`.
6. In `apps/gallery/src/app.tsx`, replace every import line from `import { useEffect, useRef, useState } from "react";`
   through `import { ErrorBoundary } from "./ui.tsx";` (the page, router, editor and picker imports)
   with the block below; the `virtual:jp-manifest`, `@jplimack/styles` and `@jplimack/styles/brand`
   imports above it stay as they are:
   ```tsx
   import { lazy, Suspense, useEffect, useRef, useState } from "react";
   import { findRecipe } from "./docs/recipe-routes.ts";
   import { href, useRoute } from "./router.ts";
   import { ROUTE as PICKER_ROUTE } from "./theme-picker/picker-state.ts";
   import { useApplyPickerTheme } from "./theme-picker/use-applied-theme.ts";
   import { ErrorBoundary } from "./ui.tsx";

   const ExamplesPage = lazy(() =>
     import("./docs/examples-page.tsx").then((module) => ({ default: module.ExamplesPage })),
   );
   const GettingStartedPage = lazy(() =>
     import("./docs/getting-started-page.tsx").then((module) => ({
       default: module.GettingStartedPage,
     })),
   );
   const McpPage = lazy(() =>
     import("./docs/mcp-page.tsx").then((module) => ({ default: module.McpPage })),
   );
   const ProjectPage = lazy(() =>
     import("./docs/project-page.tsx").then((module) => ({ default: module.ProjectPage })),
   );
   const RecipePage = lazy(() =>
     import("./docs/recipes-page.tsx").then((module) => ({ default: module.RecipePage })),
   );
   const RecipesIndexPage = lazy(() =>
     import("./docs/recipes-page.tsx").then((module) => ({ default: module.RecipesIndexPage })),
   );
   const ThemingPage = lazy(() =>
     import("./docs/theming-page.tsx").then((module) => ({ default: module.ThemingPage })),
   );
   const BrandColourPage = lazy(() =>
     import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandColourPage })),
   );
   const BrandGuidelinesPage = lazy(() =>
     import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandGuidelinesPage })),
   );
   const BrandLogoPage = lazy(() =>
     import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandLogoPage })),
   );
   const BrandOverview = lazy(() =>
     import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandOverview })),
   );
   const BrandTypographyPage = lazy(() =>
     import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandTypographyPage })),
   );
   const BrandVoicePage = lazy(() =>
     import("./pages/brand-pages.tsx").then((module) => ({ default: module.BrandVoicePage })),
   );
   const ComponentPage = lazy(() =>
     import("./pages/component-page.tsx").then((module) => ({ default: module.ComponentPage })),
   );
   const TokensPage = lazy(() =>
     import("./pages/tokens-page.tsx").then((module) => ({ default: module.TokensPage })),
   );
   const ThemeEditor = lazy(() =>
     import("./theme-editor.tsx").then((module) => ({ default: module.ThemeEditor })),
   );
   const ThemePickerPage = lazy(() =>
     import("./theme-picker/theme-picker-page.tsx").then((module) => ({
       default: module.ThemePickerPage,
     })),
   );
   ```
   The `Page` function body is unchanged: it renders these constants exactly as it rendered the
   imported components.
7. In `app.tsx`, add directly before `function categoryLabel(`:
   ```tsx
   function PageLoading() {
     return (
       <p className="g-meta" role="status">
         Loading…
       </p>
     );
   }

   ```
   Replace `<Page route={route} previewWidth={previewWidth} />` (inside `<ErrorBoundary key={path}>`) with
   ```tsx
   <Suspense fallback={<PageLoading />}>
     <Page route={route} previewWidth={previewWidth} />
   </Suspense>
   ```
   and replace `{editorOpen ? <ThemeEditor /> : null}` with
   ```tsx
   {editorOpen ? (
     <Suspense fallback={null}>
       <ThemeEditor />
     </Suspense>
   ) : null}
   ```
8. Run `make gallery-budget`; it exits 0 (AC1). Apply the ratchet rule to the printed JavaScript and
   CSS figures and write them into `initialJs` and `initialCss` (330,045 → `350_000`, 43,247 →
   `60_000` on the pre-flight copy; use your own printed figures). Run `make gallery-budget` again;
   it exits 0 (AC2).
9. Tests. In `vitest.config.ts`, in the `docs` project's `resolve.alias` array, add after the
   entry whose `find` is `"@styles-src"`:
   ```ts
   {
     find: /^virtual:jp-manifest$/,
     replacement: join(import.meta.dirname, "packages/styles/manifest.generated.json"),
   },
   ```
   Create `apps/gallery/src/app.test.tsx`:
   ```tsx
   import { CATEGORIES, type Manifest, ThemeProvider } from "@jplimack/styles";
   import { act, render, screen, within } from "@testing-library/react";
   import { afterEach, describe, expect, it } from "vitest";
   import manifestJson from "../../../packages/styles/manifest.generated.json" with { type: "json" };
   import { App } from "./app.tsx";
   import { ThemeEditorProvider } from "./theme-state.tsx";

   const manifest = manifestJson as Manifest;
   /** Page modules load through dynamic import; the first import of a large page takes seconds in jsdom. */
   const FIND_TIMEOUT_MS = 15_000;
   const TEST_TIMEOUT_MS = 20_000;

   const PAGE_TITLES: Array<[route: string, title: string]> = [
     ["/docs/getting-started", "Getting started"],
     ["/docs/project", "Using it in a project"],
     ["/docs/theming", "Theming"],
     ["/docs/examples", "Examples"],
     ["/docs/mcp", "MCP server"],
     ["/docs/recipes", "Page recipes"],
     ["/docs/recipes/settings", "Settings"],
     ["/theme-picker", "Theme picker"],
     ["/", "JPlimack"],
     ["/brand/logo", "Logo"],
     ["/brand/colour", "Colour"],
     ["/brand/typography", "Typography"],
     ["/brand/voice", "Voice and tone"],
     ["/brand/guidelines", "Icons, imagery and motion"],
     ["/foundations/tokens", "Tokens"],
     ...CATEGORIES.flatMap((category): Array<[string, string]> => {
       const first = manifest.components.find((component) => component.category === category);
       return first ? [[`/components/${first.slug}`, first.name]] : [];
     }),
   ];

   function renderAt(route: string): void {
     window.location.hash = `#${route}`;
     render(
       <ThemeProvider>
         <ThemeEditorProvider>
           <App />
         </ThemeEditorProvider>
       </ThemeProvider>,
     );
   }

   /** `#main` by id: component pages such as AppShell render their own `main` landmark in their examples. */
   function mainElement(): HTMLElement {
     const main = document.getElementById("main");
     if (!main) throw new Error("missing #main");
     return main;
   }

   afterEach(() => {
     window.location.hash = "";
   });

   describe("gallery pages loaded on demand", () => {
     it(
       "shows a loading status until the page module arrives",
       async () => {
         renderAt("/docs/getting-started");
         const main = mainElement();
         expect(within(main).getByRole("status").textContent).toBe("Loading…");
         const heading = await within(main).findByRole(
           "heading",
           { level: 1 },
           { timeout: FIND_TIMEOUT_MS },
         );
         expect(heading.textContent).toBe("Getting started");
         expect(within(main).queryByText("Loading…")).toBeNull();
       },
       TEST_TIMEOUT_MS,
     );

     it.each(PAGE_TITLES)(
       "renders %s with its title",
       async (route, title) => {
         renderAt(route);
         // A recipe preview may hold its own h1 with the same name, so the page header is the first match.
         const headings = await within(mainElement()).findAllByRole(
           "heading",
           { level: 1, name: title },
           { timeout: FIND_TIMEOUT_MS },
         );
         expect(headings[0]).toBeInTheDocument();
       },
       TEST_TIMEOUT_MS,
     );

     it(
       "opens the theme editor on demand",
       async () => {
         renderAt("/docs/theming");
         await act(async () => {
           screen.getByRole("button", { name: "Theme editor" }).click();
         });
         const editor = await screen.findByRole(
           "complementary",
           { name: "Theme editor" },
           { timeout: FIND_TIMEOUT_MS },
         );
         expect(editor).toBeInTheDocument();
       },
       TEST_TIMEOUT_MS,
     );
   });
   ```
   The loading test must stay first in the file: `lazy` caches a resolved module, so only the first
   render of a page shows the fallback. Create `apps/gallery/src/app-chunk-error.test.tsx`:
   ```tsx
   import { ThemeProvider } from "@jplimack/styles";
   import { act, render, screen, within } from "@testing-library/react";
   import { afterEach, expect, it, vi } from "vitest";
   import { App } from "./app.tsx";
   import { ThemeEditorProvider } from "./theme-state.tsx";

   /** Stands in for a page chunk the network failed to deliver: importing it rejects. */
   vi.mock("./pages/component-page.tsx", () => {
     throw new Error("chunk blocked");
   });

   const FIND_TIMEOUT_MS = 15_000;
   const TEST_TIMEOUT_MS = 20_000;

   afterEach(() => {
     window.location.hash = "";
   });

   it(
     "shows the error notice when a page chunk fails to load and keeps navigation working",
     async () => {
       window.location.hash = "#/components/button";
       render(
         <ThemeProvider>
           <ThemeEditorProvider>
             <App />
           </ThemeEditorProvider>
         </ThemeProvider>,
       );
       const main = document.getElementById("main");
       if (!main) throw new Error("missing #main");
       const alert = await within(main).findByRole("alert", {}, { timeout: FIND_TIMEOUT_MS });
       expect(alert.textContent?.startsWith("This preview failed to render:")).toBe(true);
       await act(async () => {
         screen.getByRole("link", { name: "Getting started" }).click();
       });
       const heading = await within(main).findByRole(
         "heading",
         { level: 1, name: "Getting started" },
         { timeout: FIND_TIMEOUT_MS },
       );
       expect(heading).toBeInTheDocument();
     },
     TEST_TIMEOUT_MS,
   );
   ```
   Run `make test FILTER=app`: 31 tests pass.
10. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed). Quote the
    before and after `initial JavaScript` figures in the commit message, e.g.
    `chore: load each gallery page on demand` with a body line
    `First-load JavaScript 909,463 -> 330,045 bytes gzipped; budget 920,000 -> 350,000.`
11. Pitfalls: React 19 in the gallery, but keep to APIs that exist in React 18 too (`lazy`,
    `Suspense`). Do not add `"use client"` anywhere in the gallery. Declare the `lazy` constants at
    module level, never inside a component.

## Evidence
- Built by a Sonnet builder from this specification, commit 4575c99, 2026-11-30.
- `make gallery-budget`: initial JavaScript 330,045 / 350,000 (was 909,463), CSS 43,247 / 60,000; with static imports it reported the 14 expected errors.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2501 passed. `make test-react18`: 2501 passed. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
