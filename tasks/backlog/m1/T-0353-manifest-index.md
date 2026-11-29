---
id: T-0353
title: Serve the gallery shell a names-only manifest index
kind: chore
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0042
implements: []
depends_on: [T-0303, T-0350, T-0351, T-0352]
awaits: []
lanes: []
touches: [apps/gallery/src/manifest-index.ts, apps/gallery/src/manifest-index.test.ts, apps/gallery/vite-plugin-manifest.ts, apps/gallery/src/env.d.ts, apps/gallery/src/app.tsx, apps/gallery/src/pages/component-route.tsx, apps/gallery/src/docs/recipe-route.tsx, tools/gallery-budget.ts]
reuses: [T-0350]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0042-gallery-code-split.md (draft): 'first load has its own budget'"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
The gallery's first load carries only each component's slug, name, category and description and each recipe's slug, title and description, while props, example code and recipe code load with their pages.

## Out of scope
- Search, landing page and sidebar changes that consume the index: T-0372, T-0374, T-0373.
- Changes to `manifest.generated.json` or `tools/manifest.ts`: none; the index is derived in the Vite plugin.

## Acceptance criteria
- AC1. Given a `Manifest` with two components carrying `partDocs`, `examples`, `import`, `css` and `playground`, and one recipe carrying `components` and `code`, when `toManifestIndex(manifest)` runs, then it returns `{ package, components, recipes }` where each component has exactly the keys `slug`, `name`, `category`, `description` and each recipe exactly `slug`, `title`, `description`, both in the manifest's order.
- AC2. Given empty `components` and `recipes` arrays, when `toManifestIndex` runs, then it returns `{ package: "@jplimack/styles", components: [], recipes: [] }`.
- AC3. Given `GALLERY_RULES.forbiddenInInitial` extended with `partDocs`, and `lazyChunks` with `component-page` replaced by `component-route` and `recipes-page` replaced by `recipe-route`, when `make gallery-budget` runs, then it exits 0 and `initialJs` is lowered by the ratchet rule. Positive control: before `app.tsx` stops importing `virtual:jp-manifest` and before the two route files exist, it exits 2 (the script exits 1; make prints `Error 1` and exits 2) and prints, in this order, `error: lazy chunk component-route was not emitted`, `error: lazy chunk recipe-route was not emitted` and `error: initial JavaScript contains "partDocs"`.
- AC4. Given the dev gallery (`make gallery`, http://localhost:5173) at `#/components/badge`, when the `description` in `packages/styles/src/components/badge/badge.meta.ts` is edited (append ` Edited.`), then after the automatic reload the lead paragraph under the `h1` on the Badge page shows the new text, in light and in dark (both virtual modules are invalidated); the edit is reverted afterwards. Positive control: `#/components/nope` still shows the `h1` "Page not found", and `#/docs/recipes/settings` still renders the settings recipe while `#/docs/recipes/nope` shows "Page not found".

## Cases not decided here
None: the index is a projection of every component and recipe; empty is AC2; there is no filtering.

## Tests to write first
Both in `apps/gallery/src/manifest-index.test.ts`, vitest project `docs`, run with `make test FILTER=manifest-index`; both first fail on the import of `./manifest-index.ts`, which does not exist.
- AC1 — `keeps only the fields the shell needs` — `expect(toManifestIndex(fixture)).toEqual({ package: "@jplimack/styles", components: [{ slug, name, category, description } for each fixture component, in order], recipes: [{ slug, title, description }] })`, written out as literals.
- AC2 — `returns an empty index for an empty manifest` — `expect(toManifestIndex({ package: "@jplimack/styles", components: [], recipes: [] })).toEqual({ package: "@jplimack/styles", components: [], recipes: [] })`.
- AC3 — extend `forbiddenInInitial` and swap the two `lazyChunks` names first, then `make gallery-budget` — fails with the three AC3 positive-control lines (`error: lazy chunk component-route was not emitted`, `error: lazy chunk recipe-route was not emitted`, `error: initial JavaScript contains "partDocs"`) until the route files exist and `app.tsx` imports only `virtual:jp-manifest-index`; afterwards exits 0; ratchet `initialJs` and quote both figures.
- AC4 — browser check with the dev server, light and dark, recorded in the report.

## Provides
- `apps/gallery/src/manifest-index.ts`:
  - `export type ComponentSummary = Pick<ComponentDoc, "slug" | "name" | "category" | "description">`
  - `export type RecipeSummary = Pick<RecipeDoc, "slug" | "title" | "description">`
  - `export interface ManifestIndex { package: string; components: ComponentSummary[]; recipes: RecipeSummary[] }`
  - `export function toManifestIndex(manifest: Manifest): ManifestIndex`
- Virtual module `virtual:jp-manifest-index` (default export `ManifestIndex`), declared in `apps/gallery/src/env.d.ts`, served by `manifestPlugin` and invalidated together with `virtual:jp-manifest`.
- `apps/gallery/src/pages/component-route.tsx`: `export function ComponentRoute({ slug, previewWidth }: { slug: string; previewWidth: string })` — imports `virtual:jp-manifest`; finds the component by slug and renders `<ComponentPage key={slug} component={component} previewWidth={previewWidth} />`, or `null` if absent. It is a separate file so `component-page.tsx` stays importable from vitest, which has no virtual modules.
- `apps/gallery/src/docs/recipe-route.tsx`: `export function RecipeRoute({ route, previewWidth }: { route: string; previewWidth: string })` — imports `virtual:jp-manifest`; renders `RecipesIndexPage` for `/docs/recipes`, `RecipePage` (keyed by slug) for a route `findRecipe` resolves, else `null`.
- `GALLERY_RULES.lazyChunks` names `component-route` instead of `component-page` and `recipe-route` instead of `recipes-page` (each page is now bundled into its route's chunk).

## Relies on
- T-0350 — `GALLERY_RULES.forbiddenInInitial`, `GALLERY_RULES.lazyChunks`, the `gallery-budget` target and the ratchet rule.
- T-0351 — `ComponentPage`, `RecipesIndexPage` and `RecipePage` loaded with `React.lazy` from `app.tsx`, and `findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined` in `apps/gallery/src/docs/recipe-routes.ts`; this task switches those lazy imports to `ComponentRoute` and `RecipeRoute`. `RecipeDoc` and `Manifest.recipes` come from T-0303 (below).
- T-0303 — `RecipeDoc` (`slug`, `title`, `description`, `components`, `code`) and `Manifest.recipes: RecipeDoc[]` in `packages/styles/src/internal/define.ts`, exported from `@jplimack/styles`, which the AC1 fixture and `toManifestIndex` use.
- T-0352 — the gzip measurement of `apps/gallery/dist/assets/component-page-*.js` (T-0352 Measurement), taken before this task makes `component-page.tsx` reachable only through `component-route.tsx`, after which no `component-page-*.js` chunk is emitted; and the non-eager examples glob in `component-page.tsx`, which this task leaves as it is.

## Contract
None: gallery-internal; the published manifest is unchanged.

## Measurement
- Benchmark: gallery initial JavaScript via `make gallery-budget`, before figure printed by the AC3 run that fails; the manifest is 1_021_399 bytes raw / 190_926 gzipped today (`wc -c` and `gzip -c | wc -c` on `packages/styles/manifest.generated.json`), most of it example code and prop docs. Budget: ratchet rule; provisional pending D-025.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
A `Manifest` literal in `manifest-index.test.ts` with two components and one recipe (copy the shapes of `ComponentDoc`, `RecipeDoc` and `Manifest` in `packages/styles/src/internal/define.ts`; content can be minimal but must type-check, so every required field is present).

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/vite-plugin-manifest.ts`, `apps/gallery/src/env.d.ts`, `apps/gallery/src/app.tsx` (uses `manifest.components` in `App`, `Navigation` and `Page`, and `manifest.recipes` in `Page`), `apps/gallery/src/docs/recipe-routes.ts` and `packages/styles/src/internal/define.ts` (`ComponentDoc`, `RecipeDoc`, `Manifest`).
2. Write the test, then `manifest-index.ts` with `import type { ComponentDoc, Manifest, RecipeDoc } from "@jplimack/styles";` (a whole-statement `import type`, which is erased completely: the Vite plugin imports this file when the config loads, where `@jplimack/styles` does not resolve; inline `{ type X }` specifiers would leave a bare import behind under `verbatimModuleSyntax`). Build objects field by field: `components: manifest.components.map(({ slug, name, category, description }) => ({ slug, name, category, description }))`, and the same for recipes with `slug, title, description`.
3. Plugin: add `const INDEX_ID = "virtual:jp-manifest-index";` and `const RESOLVED_INDEX_ID = `\0${INDEX_ID}`;`. `resolveId` returns `RESOLVED_ID` for `VIRTUAL_ID`, `RESOLVED_INDEX_ID` for `INDEX_ID`, else `undefined`. In `load`, for `RESOLVED_INDEX_ID`: `this.addWatchFile(manifestFile)` and return `` `export default ${JSON.stringify(toManifestIndex(JSON.parse(readFileSync(manifestFile, "utf8")) as Manifest))};` `` (add `import type { Manifest } from "@jplimack/styles";` and `import { toManifestIndex } from "./src/manifest-index.ts";`). In `configureServer`'s `run`, invalidate both ids: `for (const id of [RESOLVED_ID, RESOLVED_INDEX_ID]) { const module = server.moduleGraph.getModuleById(id); if (module) server.moduleGraph.invalidateModule(module); }`.
4. `env.d.ts`: add
   ```ts
   declare module "virtual:jp-manifest-index" {
     import type { ManifestIndex } from "./manifest-index.ts";

     const index: ManifestIndex;
     export default index;
   }
   ```
5. Create `apps/gallery/src/pages/component-route.tsx` (`import manifest from "virtual:jp-manifest";`, `import { ComponentPage } from "./component-page.tsx";`) and `apps/gallery/src/docs/recipe-route.tsx` (`import manifest from "virtual:jp-manifest";`, `import { findRecipe } from "./recipe-routes.ts";`, `import { RecipePage, RecipesIndexPage } from "./recipes-page.tsx";`) as in Provides. Do not import the virtual module from `component-page.tsx`, `recipes-page.tsx` or `recipe-routes.ts`: vitest imports them.
6. `app.tsx`: replace `import manifest from "virtual:jp-manifest";` with `import index from "virtual:jp-manifest-index";`; `Navigation` takes `components: ComponentSummary[]` (import the type from `./manifest-index.ts`); the topbar count uses `index.components.length` and `index.package`; the filter runs over `index.components`. Replace the lazy `ComponentPage`, `RecipesIndexPage` and `RecipePage` with
   `const ComponentRoute = lazy(() => import("./pages/component-route.tsx").then((module) => ({ default: module.ComponentRoute })));` and `const RecipeRoute = lazy(() => import("./docs/recipe-route.tsx").then((module) => ({ default: module.RecipeRoute })));`. In `Page`: `const recipeSlug = /^\/docs\/recipes\/([a-z0-9-]+)$/.exec(route)?.[1];` then `if (route === "/docs/recipes" || index.recipes.some((recipe) => recipe.slug === recipeSlug)) return <RecipeRoute route={route} previewWidth={previewWidth} />;`; for components `const slug = /^\/components\/([a-z0-9-]+)$/.exec(route)?.[1];` then `if (slug && index.components.some((component) => component.slug === slug)) return <ComponentRoute slug={slug} previewWidth={previewWidth} />;`. Drop the static `findRecipe` import.
7. Append `"partDocs"` to `GALLERY_RULES.forbiddenInInitial`; in `GALLERY_RULES.lazyChunks` replace `component-page` with `component-route` and `recipes-page` with `recipe-route`; run `make gallery-budget`; ratchet `initialJs` and quote both figures in the commit message.
8. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so); then AC4 in the browser.
9. Pitfall: the `docs` vitest project has no alias for virtual modules, so never import `virtual:*` from a module a test imports (`manifest-index.ts`, `component-page.tsx`, `recipes-page.tsx`, `recipe-routes.ts` must not).
