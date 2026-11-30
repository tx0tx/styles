---
id: T-0351
title: Load each gallery page on demand
kind: chore
state: draft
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
touches: [apps/gallery/src/app.tsx, apps/gallery/src/main.tsx, apps/gallery/src/favicon.ts, apps/gallery/src/logo-svg.ts, apps/gallery/src/pages/brand-pages.tsx, apps/gallery/src/docs/recipe-routes.ts, apps/gallery/src/docs/recipes-page.tsx, apps/gallery/src/docs/recipes-page.test.tsx, tools/gallery-budget.ts]
reuses: [T-0438]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0042-gallery-code-split.md (draft): 'split component pages, docs, brand book and the theme picker with React.lazy'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Opening the gallery downloads only the shell and the page being viewed, not every page's code.

## Out of scope
- Component examples, which still load eagerly inside the component page chunk: T-0352.
- The full manifest, which the shell still imports for the sidebar and routing: T-0353.
- The search palette and landing page (they arrive lazy from the start): T-0372, T-0374.
- Visual changes: none intended; the only new UI is a one-line loading status while a page chunk downloads.

## Acceptance criteria
- AC1. Given `GALLERY_RULES.lazyChunks` extended with `getting-started-page`, `project-page`, `theming-page`, `examples-page`, `mcp-page`, `recipes-page`, `brand-pages`, `tokens-page`, `component-page`, `theme-picker-page`, `theme-editor` and `favicon`, when `make gallery-budget` runs, then it exits 0 (each chunk is emitted and none is in `index.html`'s initial assets). Positive control: before the imports are made dynamic, the same command exits 2 (the script exits 1; make prints `Error 1` and exits 2) with `error: lazy chunk component-page was not emitted` (and one such line for each of the twelve names).
- AC2. Given the built gallery, when `make gallery-budget` runs after this change, then the `initial JavaScript` figure it prints is lower than the figure recorded in Build notes 1, and `GALLERY_RULES.initialJs` equals the ratchet of the new figure (T-0437 Build notes 7).
- AC3. Given the dev gallery (`make gallery`, http://localhost:5173), when each of these routes is opened in light and in dark — `#/docs/getting-started`, `#/docs/project`, `#/docs/theming`, `#/docs/examples`, `#/docs/mcp`, `#/docs/recipes`, `#/docs/recipes/settings`, `#/theme-picker`, `#/`, `#/brand/logo`, `#/brand/colour`, `#/brand/typography`, `#/brand/voice`, `#/brand/guidelines`, `#/foundations/tokens`, and the first component under each sidebar category heading — then the `h1` inside `#main` shows the page's title, the page body matches the screenshot of `#main` that Build notes 1 saved for the same route and scheme before any edit (`$TMPDIR/t0351-before/<name>-<scheme>.png`), the console has no errors, and the colours follow the scheme (light: warm paper background, dark ink text; dark: dark background, light text). With DevTools network throttling "Slow 4G" and the cache disabled, `#main` shows `Loading…` until the page chunk arrives.
- AC4. Given the built gallery served by Vite's preview server (`make gallery-build`, then the Build notes 10 preview command, http://localhost:4173) and the request URL pattern `*component-page-*.js` blocked in DevTools (Network request blocking), when `#/components/button` is opened, then `#main` shows the existing `ErrorBoundary` notice, `role="alert"`, text starting `This preview failed to render:`, and clicking a sidebar docs link still navigates to that page. Positive control: unblocking and reloading renders the Button page.

## Cases not decided here
None: the only inputs are routes, all listed in AC3; unknown routes keep the existing "Page not found" branch, which is not lazy.

## Tests to write first
- AC1 — extend `GALLERY_RULES.lazyChunks` in `tools/gallery-budget.ts` first, then run `make gallery-budget` — fails with `error: lazy chunk <name> was not emitted` for each of the twelve names until the imports are dynamic; afterwards exits 0.
- AC2 — `make gallery-budget` after AC1 passes — compare the printed `initial JavaScript: <n>` with the Build notes 1 figure (`n` must be lower); set `initialJs` to the ratchet of `n`, run again (exit 0). Fails before because Build notes 1's figure is the starting point and the budget still holds T-0438's value. The report quotes both figures.
- AC3 — browser check in the dev gallery at the routes listed, comparing each against its Build notes 1 screenshot; the report lists each route with "light ok / dark ok" and names any route whose page body differs from its before screenshot. The existing `apps/gallery/src/docs/pages.test.tsx` and `apps/gallery/src/docs/recipes-page.test.tsx` (vitest project `docs`) must still pass, the latter with only its `findRecipe` import path changed, proving the page modules export the same components (regression guard; passes before and after).
- AC4 — browser check with request blocking against the preview server (http://localhost:4173, the built `apps/gallery/dist`, where the chunk is `assets/component-page-<hash>.js`; the dev server serves `/src/pages/component-page.tsx`, which the pattern does not match); the report records the alert text seen and the positive control.

## Provides
- Every page module is loaded through `React.lazy` from `apps/gallery/src/app.tsx` with the pattern `lazy(() => import("<module>").then((module) => ({ default: module.<Export> })))`; later page tasks (T-0353, T-0372, T-0374) follow it.
- `apps/gallery/src/logo-svg.ts`: `export function logoSvg(logo: BrandLogo, palette: LogoPalette): string` (moved from `brand-pages.tsx`, same body).
- `apps/gallery/src/favicon.ts`: `export function setFavicon(): void` (moved from `main.tsx`, same body).
- `apps/gallery/src/docs/recipe-routes.ts`: `export function findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined` (moved from `recipes-page.tsx`, same body).
- `PageLoading` in `app.tsx`: `function PageLoading() { return <p className="g-meta" role="status">Loading…</p>; }`, used as every page's Suspense fallback.

## Relies on
- T-0305 — `RecipesIndexPage({ recipes }: { recipes: RecipeDoc[] })`, `RecipePage({ recipe, previewWidth }: { recipe: RecipeDoc; previewWidth: string })` and `findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined` in `apps/gallery/src/docs/recipes-page.tsx`, rendered from `Page` in `app.tsx` for `/docs/recipes` and `/docs/recipes/<slug>`; this task makes the two pages lazy and moves `findRecipe` out so routing does not pull the page module into the first load.
- T-0438 — `tools/gallery-budget.ts` `GALLERY_RULES.lazyChunks` (a `string[]` of chunk-name prefixes), the `gallery-budget` make target, and the ratchet rule (T-0437 Build notes 7).

## Contract
None: gallery-internal; nothing published changes.

## Measurement
- Benchmark: gallery initial JavaScript, fixture `apps/gallery/dist` from `make gallery-budget`; before figure recorded by Build notes 1; budget: ratchet of the new figure; provisional pending D-025.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None: uses the built gallery.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Before any edit:
   - Run `make gallery-budget` and write down the printed `initial JavaScript: <n>` figure (the "before" for AC2).
   - Take the AC3 "before" screenshots: `mkdir -p "$TMPDIR/t0351-before"`, run `make gallery` (leave it running), and open each AC3 route at http://localhost:5173 in a 1280 × 900 browser window. For each route, in light and then in dark (the header's "Colour scheme" toggle), wait until the `h1` inside `#main` is visible, then save a screenshot of the `#main` element (Chrome DevTools: select `#main` in Elements, then Command Menu `⌘⇧P` / `Ctrl+Shift+P` → "Capture node screenshot", or the browser tool's element screenshot) as `$TMPDIR/t0351-before/<name>-<scheme>.png`, where `<name>` is the route without `#/` with `/` replaced by `-` (`docs-getting-started`, `brand-logo`, `components-button`; `home` for `#/`) and `<scheme>` is `light` or `dark`. That is two files per AC3 route; `ls "$TMPDIR/t0351-before" | wc -l` must print twice the number of AC3 routes. Stop the dev server.
2. Open `apps/gallery/src/app.tsx` (the `Page` function and the imports at the top), `apps/gallery/src/main.tsx`, `apps/gallery/src/pages/brand-pages.tsx` lines 1-60, and `apps/gallery/src/docs/recipes-page.tsx`.
3. Move `logoSvg` (brand-pages.tsx, with the `createElement` and `renderToStaticMarkup` imports and the `BrandLogo`, `LogoPalette` type imports it needs) into `apps/gallery/src/logo-svg.ts`; brand-pages.tsx imports it from `../logo-svg.ts` and drops imports it no longer uses. Reason: `main.tsx` imports `logoSvg` for the favicon, which pulls every brand page and `react-dom/server` into the first load.
4. Move `setFavicon` (with its JSDoc) out of `main.tsx` into `apps/gallery/src/favicon.ts`, exported; it imports `jplimack` from `@jplimack/styles/brand`, `oklchToHex` from `@styles-src/theme/color.ts`, `resolveSemantic` from `@styles-src/theme/resolve.ts` and `logoSvg` from `./logo-svg.ts`. In `main.tsx` delete the `setFavicon();` call and those imports, and add `void import("./favicon.ts").then(({ setFavicon }) => setFavicon());` as the last statement, after `createRoot(root).render(...)`.
5. Move `findRecipe` out of `recipes-page.tsx` into the new `apps/gallery/src/docs/recipe-routes.ts`, same body, importing `type RecipeDoc` from `@jplimack/styles`; `recipes-page.test.tsx` imports it from `./recipe-routes.ts` (its tests are otherwise unchanged). `app.tsx` imports `findRecipe` statically from `./docs/recipe-routes.ts`: a static import from `recipes-page.tsx` would put that module, and every recipe it globs, back in the first load.
6. In `app.tsx` add `lazy` and `Suspense` to the `react` import and replace the static page imports with one `const` each, for example:
   ```ts
   const ComponentPage = lazy(() =>
     import("./pages/component-page.tsx").then((module) => ({ default: module.ComponentPage })),
   );
   ```
   Do this for `GettingStartedPage`, `ProjectPage`, `ThemingPage`, `ExamplesPage`, `McpPage`, `RecipesIndexPage` and `RecipePage` (both from `./docs/recipes-page.tsx`), `BrandOverview`, `BrandLogoPage`, `BrandColourPage`, `BrandTypographyPage`, `BrandVoicePage` and `BrandGuidelinesPage` (each its own `lazy`, all importing `./pages/brand-pages.tsx`), `TokensPage`, `ComponentPage`, `ThemePickerPage` (from `./theme-picker/theme-picker-page.tsx`) and `ThemeEditor` (from `./theme-editor.tsx`). Keep `ROUTE as PICKER_ROUTE` and `useApplyPickerTheme` static (the shell needs them). Declare the `lazy` constants at module level, never inside a component.
7. Add `PageLoading` (Provides) to `app.tsx`. Wrap `<Page …/>` inside the existing `<ErrorBoundary key={path}>` with `<Suspense fallback={<PageLoading />}>`. Render the editor as `{editorOpen ? <Suspense fallback={null}><ThemeEditor /></Suspense> : null}`.
8. Append the twelve names from AC1 to `GALLERY_RULES.lazyChunks` and run `make gallery-budget`. Vite names a dynamically imported chunk after the module's file name without extension (`component-page-<hash>.js`, one `brand-pages-<hash>.js` for all six brand pages). When a name is still reported as not emitted after every import in step 6 is dynamic, stop and report the output of `ls apps/gallery/dist/assets` instead of renaming the prefix.
9. Lower `initialJs` by the ratchet rule (AC2) and quote the before and after figures in the commit message.
10. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so). Then:
   - AC3 at http://localhost:5173 (`make gallery`) in light and dark, taking the same `#main` screenshot per route and scheme as Build notes 1 and comparing it with the saved one.
   - AC4 against the built gallery, never the dev server: run `make gallery-build`, then, from the repository root, `PATH="$(ls -d "$PWD"/bin/node-v26.13.1-*/bin):$PATH" bin/pnpm-12.23.0 --filter @jplimack/styles-gallery run preview` (the gallery's `preview` script, `vite preview`, on the pinned node), open http://localhost:4173/#/components/button with `*component-page-*.js` blocked, record the result, then unblock, reload, and stop the preview server.
11. Pitfalls: React 19 in the gallery, but keep to APIs that exist in React 18 too (`lazy`, `Suspense`). Do not add `"use client"` anywhere in the gallery. Write imports sorted the way Biome sorts them.
