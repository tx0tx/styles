---
id: T-0353
title: Serve the gallery shell a names-only manifest index
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0042
implements: []
depends_on: [T-0303, T-0351, T-0352, T-0432, T-0438]
awaits: []
lanes: []
touches: [apps/gallery/src/manifest-index.ts, apps/gallery/src/manifest-index.test.ts, apps/gallery/vite-plugin-manifest.ts, apps/gallery/src/vite-plugin-manifest.test.ts, apps/gallery/src/env.d.ts, apps/gallery/src/app.tsx, apps/gallery/src/app.test.tsx, apps/gallery/src/pages/component-route.tsx, apps/gallery/src/docs/recipe-route.tsx, tools/gallery-budget.ts, vitest.config.ts]
reuses: [T-0438]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0042-gallery-code-split.md (draft): 'first load has its own budget'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0303, T-0351, T-0352, T-0432, T-0438]
---

## Outcome
The gallery's first load carries only each component's slug, name, category and description and each recipe's slug, title and description, while props, example code and recipe code load with their pages.

## Out of scope
- Search, landing page and sidebar changes that consume the index: T-0372, T-0374, T-0373.
- Changes to `manifest.generated.json` or `tools/manifest.ts`: none; the index is derived in the Vite plugin.
- Revisiting the ratchet with a fixed first-load target, which D-025 schedules for after this task: not this task.

## Acceptance criteria
- AC1. Given a `Manifest` with two components carrying `partDocs`, `examples`, `import`, `css` and `playground`, and one recipe carrying `components` and `code`, when `toManifestIndex(manifest)` runs, then it returns `{ package, components, recipes }` where each component has exactly the keys `slug`, `name`, `category`, `description` and each recipe exactly `slug`, `title`, `description`, both in the manifest's order.
- AC2. Given empty `components` and `recipes` arrays, when `toManifestIndex` runs, then it returns `{ package: "@jplimack/styles", components: [], recipes: [] }`.
- AC3. Given `GALLERY_RULES.forbiddenInInitial` extended with `"partDocs"`, and `lazyChunks` with `component-page` replaced by `component-route` and `recipes-page` replaced by `recipe-route`, when `make gallery-budget` runs after this task's `app.tsx` change, then it exits 0 and prints `ok   initial JavaScript: <n> / 160000 bytes gzipped` (pre-flight: 147958). Positive control: with only the `tools/gallery-budget.ts` edits made (before `app.tsx` changes), the same command exits 2 (the script exits 1; make prints `Error 1`) and prints, in this order, `error: lazy chunk recipe-route was not emitted`, `error: lazy chunk component-route was not emitted` and `error: initial JavaScript contains "partDocs"` (observed on the pre-flight copy).
- AC4. Given `manifestPlugin(repoRoot)` and a context `{ addWatchFile: vi.fn() }`, when `resolveId("virtual:jp-manifest-index")` and then `load.call(context, "\0virtual:jp-manifest-index")` are called, then they return `"\0virtual:jp-manifest-index"` and exactly `` `export default ${JSON.stringify(toManifestIndex(manifest))};` `` (manifest read from `packages/styles/manifest.generated.json`), and `addWatchFile` was called with that file's absolute path.
- AC5. Given `App` rendered at `#/components/nope` and at `#/docs/recipes/nope`, when the page settles, then the `h1` inside `#main` reads "Page not found". Positive control: the existing `app.test.tsx` rows `/docs/recipes/settings` ("Settings") and `/components/<first slug of each category>` (its name) render their pages through `RecipeRoute` and `ComponentRoute`.

## Cases not decided here
None: the index is a projection of every component and recipe; empty is AC2; there is no filtering; unknown slugs are AC5.

## Tests to write first
- AC1 — `keeps only the fields the shell needs` in `apps/gallery/src/manifest-index.test.ts` (project `docs`, `make test FILTER=manifest-index`) — `expect(toManifestIndex(fixture)).toEqual(...)` against the literal in Build notes 2; fails before because `./manifest-index.ts` does not exist.
- AC2 — `returns an empty index for an empty manifest` in the same file — `expect(toManifestIndex({ package: "@jplimack/styles", components: [], recipes: [] })).toEqual({ package: "@jplimack/styles", components: [], recipes: [] })`; fails before for the same missing module.
- AC3 — `make gallery-budget` after Build notes 8 (before 9): exits 2 with the three AC3 lines in order (observed); after Build notes 10: exits 0 and prints `/ 160000 bytes gzipped`.
- AC4 — `serves the names-only index as virtual:jp-manifest-index` in `apps/gallery/src/vite-plugin-manifest.test.ts` (`make test FILTER=vite-plugin-manifest`) — `toBe("\0virtual:jp-manifest-index")`, `toBe` the exact export string, `toHaveBeenCalledWith(manifestFile)`; fails before because `resolveId` returns `undefined` for that id (and `./manifest-index.ts` does not exist).
- AC5 — `shows Page not found at %s` (`it.each(["/components/nope", "/docs/recipes/nope"])`) in `apps/gallery/src/app.test.tsx` (`make test FILTER=app.test`) — `expect(heading.textContent).toBe("Page not found")`; regression guard: it passes before and after, and fails only if the index-based route checks send an unknown slug to a route that renders `null`.

## Provides
- `apps/gallery/src/manifest-index.ts`:
  - `export type ComponentSummary = Pick<ComponentDoc, "slug" | "name" | "category" | "description">`
  - `export type RecipeSummary = Pick<RecipeDoc, "slug" | "title" | "description">`
  - `export interface ManifestIndex { package: string; components: ComponentSummary[]; recipes: RecipeSummary[] }`
  - `export function toManifestIndex(manifest: Manifest): ManifestIndex`
- Virtual module `virtual:jp-manifest-index` (default export `ManifestIndex`), declared in `apps/gallery/src/env.d.ts`, served by `manifestPlugin` (AC4) and invalidated together with `virtual:jp-manifest`; in the `docs` vitest project it is aliased to `packages/styles/manifest.generated.json` (a superset of the index).
- `apps/gallery/src/pages/component-route.tsx`: `export function ComponentRoute({ slug, previewWidth }: { slug: string; previewWidth: string })` — imports `virtual:jp-manifest`; renders `<ComponentPage key={slug} component={component} previewWidth={previewWidth} />` for the slug, or `null` if absent.
- `apps/gallery/src/docs/recipe-route.tsx`: `export function RecipeRoute({ route, previewWidth }: { route: string; previewWidth: string })` — imports `virtual:jp-manifest`; renders `RecipesIndexPage` for `/docs/recipes`, `RecipePage` (keyed by slug) for a route `findRecipe` resolves, else `null`.
- `GALLERY_RULES.lazyChunks` names `component-route` instead of `component-page` and `recipe-route` instead of `recipes-page`; `GALLERY_RULES.forbiddenInInitial` includes `"partDocs"`; `GALLERY_RULES.initialJs` is `160_000` (AC3).

## Relies on
- T-0438 — `GALLERY_RULES.forbiddenInInitial`, `GALLERY_RULES.lazyChunks`, `initialJs` in `tools/gallery-budget.ts`, checked by `checkGallery(html, assets, rules)` with the messages `lazy chunk ${prefix} was not emitted` and `initial JavaScript contains "${needle}"`, and the `gallery-budget` make target.
- T-0351 — `ComponentPage`, `RecipesIndexPage` and `RecipePage` loaded with `React.lazy` from `app.tsx`; `Page({ route, path, previewWidth })` in `app.tsx` matching on `path` (`const path = route.split("?")[0] ?? route;` in `App`); `findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined` in `apps/gallery/src/docs/recipe-routes.ts`; the `docs` vitest alias `^virtual:jp-manifest$`; `apps/gallery/src/app.test.tsx` with `renderAt(route)`, `mainElement()`, `FIND_TIMEOUT_MS`, `TEST_TIMEOUT_MS` and `PAGE_TITLES`.
- T-0303 — `RecipeDoc` (`slug`, `title`, `description`, `components`, `code`) and `Manifest.recipes: RecipeDoc[]` in `packages/styles/src/internal/define.ts`, exported from `@jplimack/styles`.
- T-0352 — `GALLERY_RULES.lazyChunks` gains `"button.examples"` and `"line-chart.examples"`, and `component-page.tsx` loads examples through the non-eager glob; this task leaves both as they are.
- T-0432 — `import brand from "virtual:jp-brand";` as line 1 of `app.tsx` and `Page` passing `brand` to the brand pages; this task's import edits sit next to that line, so it builds on T-0432's form.

## Contract
None: gallery-internal; the published manifest is unchanged.

## Measurement
- Benchmark: gallery initial JavaScript via `make gallery-budget`. Before: `ok   initial JavaScript: 330609 / 350000 bytes gzipped` (pre-flight, main plus wave 7); after: 147958. Budget by the D-025 ratchet (measurement rounded up to the next 10 kB plus 10 kB): `initialJs: 160_000`. The manifest is 1_119_254 bytes raw / 208_723 gzipped (`wc -c packages/styles/manifest.generated.json`, `gzip -c packages/styles/manifest.generated.json | wc -c`).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
The `Manifest` literal in Build notes 2 (two components, one recipe), typed `Manifest` so every required field is present.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `apps/gallery/vite-plugin-brand.ts` and `vite-plugin-brand.test.ts` (T-0432) for the plugin test. Pre-flighted 2026-11-30 on a scratch copy of main with wave 7 (T-0352, T-0370, T-0371, T-0432) applied, together with T-0361 and T-0433: Build notes 2–11 applied verbatim; `make typecheck` and `make test` (142 files, 2543 tests) passed; AC3's failing run and its exact line order observed, then `make gallery-budget` printed 147958 / 160000; Biome reported nothing on the new and edited files. Defects fixed from the earlier draft: `app.tsx` is imported by the `docs` tests (T-0351), so `virtual:jp-manifest-index` needs a `docs` alias, or every app test fails to resolve it; a relative `import type` inside `declare module` is not allowed (TypeScript silently made the index `any`, three TS7006 errors), so `env.d.ts` uses an `import("./manifest-index.ts")` type; `Page` matches on `path`, not `route` (query strings); the AC3 error order is recipe-route first (list order); the AC4 browser check became the plugin test AC4 and the app test AC5; the old pitfall "never import `virtual:*` from a tested module" no longer holds (`virtual:jp-manifest` is aliased); the manifest size and `initialJs` figures were re-measured. Shared file: `apps/gallery/src/env.d.ts` is also edited by T-0433 (which appends after the `virtual:jp-brand` block); this task inserts after the `virtual:jp-manifest` block; `git merge-file` merged both cleanly. Executor: sonnet.

## Build notes
1. Open `apps/gallery/vite-plugin-manifest.ts`, `apps/gallery/src/env.d.ts`, `apps/gallery/src/app.tsx`, `apps/gallery/src/app.test.tsx`, `apps/gallery/src/docs/recipe-routes.ts`, `tools/gallery-budget.ts`, `vitest.config.ts` and `packages/styles/src/internal/define.ts` (`ComponentDoc`, `RecipeDoc`, `Manifest`).
2. Create `apps/gallery/src/manifest-index.test.ts`:
   ```ts
   import type { Manifest } from "@jplimack/styles";
   import { describe, expect, it } from "vitest";
   import { toManifestIndex } from "./manifest-index.ts";

   const fixture: Manifest = {
     package: "@jplimack/styles",
     components: [
       {
         slug: "button",
         name: "Button",
         category: "actions",
         description: "Triggers an action.",
         a11y: ["Is a native button."],
         import: 'import { Button } from "@jplimack/styles";',
         css: "@jplimack/styles/components/button.css",
         stylesheet: "@jplimack/styles/styles.css",
         partDocs: [{ name: "Button", props: [] }],
         examples: [{ name: "Solid", title: "Solid", code: "<Button />" }],
         playground: { children: "Save" },
       },
       {
         slug: "dialog",
         name: "Dialog",
         category: "overlays",
         description: "A modal window.",
         a11y: ["Traps focus."],
         import: 'import { Dialog } from "@jplimack/styles";',
         css: "@jplimack/styles/components/dialog.css",
         stylesheet: "@jplimack/styles/styles.css",
         partDocs: [{ name: "Dialog", props: [] }],
         examples: [{ name: "Confirm", title: "Confirm", code: "<Dialog />" }],
         playground: {},
       },
     ],
     recipes: [
       {
         slug: "settings",
         title: "Settings",
         description: "A settings page.",
         components: ["Button"],
         code: "export function Settings() {}",
       },
     ],
   };

   describe("toManifestIndex", () => {
     it("keeps only the fields the shell needs", () => {
       expect(toManifestIndex(fixture)).toEqual({
         package: "@jplimack/styles",
         components: [
           { slug: "button", name: "Button", category: "actions", description: "Triggers an action." },
           { slug: "dialog", name: "Dialog", category: "overlays", description: "A modal window." },
         ],
         recipes: [{ slug: "settings", title: "Settings", description: "A settings page." }],
       });
     });

     it("returns an empty index for an empty manifest", () => {
       expect(toManifestIndex({ package: "@jplimack/styles", components: [], recipes: [] })).toEqual({
         package: "@jplimack/styles",
         components: [],
         recipes: [],
       });
     });
   });
   ```
   Then create `apps/gallery/src/manifest-index.ts` (a whole-statement `import type`, erased completely: the Vite plugin imports this file when the config loads, where `@jplimack/styles` does not resolve):
   ```ts
   import type { ComponentDoc, Manifest, RecipeDoc } from "@jplimack/styles";

   export type ComponentSummary = Pick<ComponentDoc, "slug" | "name" | "category" | "description">;
   export type RecipeSummary = Pick<RecipeDoc, "slug" | "title" | "description">;

   /** What the gallery shell needs before any page loads. */
   export interface ManifestIndex {
     package: string;
     components: ComponentSummary[];
     recipes: RecipeSummary[];
   }

   /** The manifest without props, examples or recipe code, in the manifest's order. */
   export function toManifestIndex(manifest: Manifest): ManifestIndex {
     return {
       package: manifest.package,
       components: manifest.components.map(({ slug, name, category, description }) => ({
         slug,
         name,
         category,
         description,
       })),
       recipes: manifest.recipes.map(({ slug, title, description }) => ({ slug, title, description })),
     };
   }
   ```
3. Create `apps/gallery/src/vite-plugin-manifest.test.ts`:
   ```ts
   import { readFileSync } from "node:fs";
   import { join } from "node:path";
   import type { Manifest } from "@jplimack/styles";
   import { describe, expect, it, vi } from "vitest";
   import { manifestPlugin } from "../vite-plugin-manifest.ts";
   import { toManifestIndex } from "./manifest-index.ts";

   type Hooks = {
     resolveId(id: string): string | undefined;
     load(this: { addWatchFile(file: string): void }, id: string): string | undefined;
   };

   const repoRoot = join(import.meta.dirname, "../../..");
   const manifestFile = join(repoRoot, "packages/styles/manifest.generated.json");

   describe("manifestPlugin", () => {
     it("serves the names-only index as virtual:jp-manifest-index", () => {
       const hooks = manifestPlugin(repoRoot) as unknown as Hooks;
       const context = { addWatchFile: vi.fn() };
       const manifest = JSON.parse(readFileSync(manifestFile, "utf8")) as Manifest;
       expect(hooks.resolveId("virtual:jp-manifest-index")).toBe("\0virtual:jp-manifest-index");
       expect(hooks.load.call(context, "\0virtual:jp-manifest-index")).toBe(
         `export default ${JSON.stringify(toManifestIndex(manifest))};`,
       );
       expect(context.addWatchFile).toHaveBeenCalledWith(manifestFile);
     });
   });
   ```
4. `apps/gallery/vite-plugin-manifest.ts`:
   - Imports become `execFile`, `readFileSync`, `join` as today, then `import type { Manifest } from "@jplimack/styles";`, `import type { Plugin } from "vite";`, `import { toManifestIndex } from "./src/manifest-index.ts";`.
   - After `const RESOLVED_ID = …;` add `const INDEX_ID = "virtual:jp-manifest-index";` and ``const RESOLVED_INDEX_ID = `\0${INDEX_ID}`;``.
   - `resolveId(id)` body: `if (id === VIRTUAL_ID) return RESOLVED_ID; if (id === INDEX_ID) return RESOLVED_INDEX_ID; return undefined;`.
   - At the top of `load(id)`, before `if (id !== RESOLVED_ID) return undefined;`:
     ```ts
     if (id === RESOLVED_INDEX_ID) {
       this.addWatchFile(manifestFile);
       const manifest = JSON.parse(readFileSync(manifestFile, "utf8")) as Manifest;
       return `export default ${JSON.stringify(toManifestIndex(manifest))};`;
     }
     ```
   - In `configureServer`'s `run`, replace the two lines `const module = server.moduleGraph.getModuleById(RESOLVED_ID);` and `if (module) server.moduleGraph.invalidateModule(module);` with:
     ```ts
     for (const id of [RESOLVED_ID, RESOLVED_INDEX_ID]) {
       const module = server.moduleGraph.getModuleById(id);
       if (module) server.moduleGraph.invalidateModule(module);
     }
     ```
5. `apps/gallery/src/env.d.ts`: insert directly after the closing `}` of the `declare module "virtual:jp-manifest"` block (before the `virtual:jp-brand` block), with one blank line on each side:
   ```ts
   declare module "virtual:jp-manifest-index" {
     // An ambient module cannot import a relative path; an import type can.
     const index: import("./manifest-index.ts").ManifestIndex;
     export default index;
   }
   ```
6. `vitest.config.ts`, in the `docs` project's `resolve.alias` array, insert directly after the `^virtual:jp-manifest$` entry:
   ```ts
   {
     // A superset of the index: the shell reads only the index's fields from it.
     find: /^virtual:jp-manifest-index$/,
     replacement: join(import.meta.dirname, "packages/styles/manifest.generated.json"),
   },
   ```
7. Create `apps/gallery/src/pages/component-route.tsx`:
   ```tsx
   import manifest from "virtual:jp-manifest";
   import { ComponentPage } from "./component-page.tsx";

   /** Looks the component up in the full manifest, which loads with this chunk. */
   export function ComponentRoute({ slug, previewWidth }: { slug: string; previewWidth: string }) {
     const component = manifest.components.find((candidate) => candidate.slug === slug);
     return component ? (
       <ComponentPage key={slug} component={component} previewWidth={previewWidth} />
     ) : null;
   }
   ```
   and `apps/gallery/src/docs/recipe-route.tsx`:
   ```tsx
   import manifest from "virtual:jp-manifest";
   import { findRecipe } from "./recipe-routes.ts";
   import { RecipePage, RecipesIndexPage } from "./recipes-page.tsx";

   /** The recipes index or one recipe, from the full manifest, which loads with this chunk. */
   export function RecipeRoute({ route, previewWidth }: { route: string; previewWidth: string }) {
     if (route === "/docs/recipes") return <RecipesIndexPage recipes={manifest.recipes} />;
     const recipe = findRecipe(manifest.recipes, route);
     return recipe ? (
       <RecipePage key={recipe.slug} recipe={recipe} previewWidth={previewWidth} />
     ) : null;
   }
   ```
8. `tools/gallery-budget.ts`: in `lazyChunks` replace `"recipes-page",` with `"recipe-route",` and `"component-page",` with `"component-route",`; `forbiddenInInitial` becomes `["renderToStaticMarkup", "Whole pages built only from library components", "partDocs"]`. Run `make gallery-budget` and record AC3's positive control: exit 2 with the three lines in AC3's order.
9. `apps/gallery/src/app.tsx`:
   - Replace `import manifest from "virtual:jp-manifest";` with `import index from "virtual:jp-manifest-index";`; the `@jplimack/styles` import becomes `import { Button, CATEGORIES, Input, Logo, Select, ThemeToggle } from "@jplimack/styles";` (no `ComponentDoc`); delete `import { findRecipe } from "./docs/recipe-routes.ts";`; add `import type { ComponentSummary } from "./manifest-index.ts";` directly before `import { routeQuery } from "./route-query.ts";`.
   - Replace the two lazy constants `RecipePage` and `RecipesIndexPage` with `const RecipeRoute = lazy(() => import("./docs/recipe-route.tsx").then((module) => ({ default: module.RecipeRoute })));`, and the lazy `ComponentPage` with `const ComponentRoute = lazy(() => import("./pages/component-route.tsx").then((module) => ({ default: module.ComponentRoute })));`.
   - `Navigation`'s prop type: `components: ComponentSummary[]`.
   - In `Page`, replace the three recipe lines (`if (path === "/docs/recipes") …`, `const recipe = findRecipe(…)`, `if (recipe) …`) with:
     ```tsx
     const recipeSlug = /^\/docs\/recipes\/([a-z0-9-]+)$/.exec(path)?.[1];
     if (path === "/docs/recipes" || index.recipes.some((recipe) => recipe.slug === recipeSlug))
       return <RecipeRoute route={path} previewWidth={previewWidth} />;
     ```
     and, after the existing `const slug = /^\/components\/([a-z0-9-]+)$/.exec(path)?.[1];`, replace the `const component = …` line and the `if (component) return <ComponentPage …/>;` lines with:
     ```tsx
     if (slug && index.components.some((component) => component.slug === slug))
       return <ComponentRoute slug={slug} previewWidth={previewWidth} />;
     ```
   - In `App`: `const components = index.components.filter(` and the topbar `{index.components.length} components · {index.package}`. No `manifest` identifier remains in the file.
10. Run `make gallery-budget` (it exits 0 and prints `initial JavaScript: 147958 / 350000`, pre-flight figure); set `initialJs: 160_000` in `tools/gallery-budget.ts` (the D-025 ratchet: 147958 rounded up to the next 10 kB, plus 10 kB) and run it again; it prints `/ 160000 bytes gzipped`.
11. `apps/gallery/src/app.test.tsx`: inside `describe("gallery pages loaded on demand", …)`, directly before `it("opens the theme editor on demand", …)`, add:
    ```tsx
    it.each(["/components/nope", "/docs/recipes/nope"])(
      "shows Page not found at %s",
      async (route) => {
        renderAt(route);
        const heading = await within(mainElement()).findByRole(
          "heading",
          { level: 1 },
          { timeout: FIND_TIMEOUT_MS },
        );
        expect(heading.textContent).toBe("Page not found");
      },
      TEST_TIMEOUT_MS,
    );
    ```
12. Gates: `make fmt`, `make typecheck`, `make test`, `make gallery-budget`, `make lint` (Trunk needs an unsandboxed run; the `useExhaustiveDependencies` finding Biome alone reports on `App`'s `[path]` effect is on main already and is not this task's to fix).
13. Commit message: `perf: serve the gallery shell a names-only manifest index` with both `initial JavaScript` figures in the body.

## Evidence
- Built by a Sonnet builder from this specification, commit 3cb0e5c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2546 passed. `make test-react18`: 2546 passed. `make gallery-budget`: 147,958 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
