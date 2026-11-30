---
id: T-0305
title: Show page recipes in the gallery
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0030
implements: []
depends_on: [T-0303]
awaits: []
lanes: []
touches: [apps/gallery/src/docs/recipes-page.tsx, apps/gallery/src/docs/recipes-page.test.tsx, apps/gallery/src/app.tsx, apps/gallery/vite-plugin-manifest.ts]
reuses: []
profile: ""
relates_to: [T-0351, T-0370]
derived_from: "the page-recipes draft this was decomposed from; E-005 — a new recipe appears in the gallery with no hand edits"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0303]
---

## Outcome
A developer can browse every page recipe in the gallery, see it rendered at the chosen preview width, and copy its published source.

## Out of scope
- The recipes themselves — T-0303, T-0306 to T-0309.
- Moving `DOCS_PAGES` into a site map — T-0370 (it must carry the "Page recipes" entry this task adds); search, landing page and collapsible navigation — T-0372, T-0374, T-0373.
- A gallery size budget — T-0437.
- Lazy loading the recipe pages and moving `findRecipe` into `apps/gallery/src/docs/recipe-routes.ts` — T-0351. Here the recipe modules load eagerly, like component examples.
- Marking "Page recipes" current on `/docs/recipes/<slug>` sub-routes — not planned: the sidebar keeps its exact-path `NavLink` match.

## Acceptance criteria
- AC1. Given `RecipesIndexPage` with the manifest recipes, when it renders, then it has exactly one `h1`, "Page recipes", and for each recipe in order a list item with a link named the recipe's title whose `href` is `#/docs/recipes/<slug>`, its description, and the text `Uses <components joined by ", ">`.
- AC2. Given `RecipePage` for the settings recipe and `previewWidth="23.4375rem"`, when it renders, then its `h1` is "Settings", it has tabs named "Preview" and "Code", the Preview panel holds a `role="group"` element named "Settings preview" with class `g-preview` and inline `max-width: 23.4375rem` that contains the live `SettingsPage` (its "Profile" heading is present), and the Code panel's `CodeBlock` shows `recipe.code` with label `settings.tsx`.
- AC3. Given every manifest recipe, when `RecipePage` renders on the server, then the output contains the recipe title; when it renders on the client, then exactly one `h1` lies outside the preview group and axe reports zero violations; and `RecipesIndexPage` also has zero axe violations.
- AC4. Given the route `/docs/recipes/no-such-recipe`, when `findRecipe(recipes, route)` runs, then it returns `undefined`, so `Page` falls through to the existing "Page not found" article. Positive control: the same function returns the settings recipe for `/docs/recipes/settings`.
- AC5. Given the dev server running, when `packages/styles/src/recipes/recipes.meta.ts` or a `*.recipe.tsx` file is edited, then the manifest plugin regenerates the manifest and the page reloads with the change.

## Cases not decided here
- No recipes — decided here: the index shows the `h1` and the paragraph "No recipes yet."; only reachable before T-0303, so not tested.
- Heading levels inside a recipe — decided here: each recipe keeps its own `h1` (a pasted page needs one), and the preview is wrapped in `<div role="group" aria-label="<title> preview">`. A `div` with role `group` is used rather than a `<section>`: a named section is a `region` landmark, and the dashboard recipe's `<main>` (T-0306) inside it would fail axe's `landmark-main-is-top-level`. AC3 counts only `h1` elements outside that group.
- A route with a trailing slash or upper-case slug (`/docs/recipes/Settings`) — `findRecipe` matches only `^/docs/recipes/([a-z0-9-]+)$` and an exact slug, as the component route does; it returns `undefined` and the page is "Page not found". Not tested beyond AC4.

## Tests to write first
The whole test file is written out in Build notes 3. It uses only built-in vitest matchers: the gallery's tsconfig does not load the jest-dom matcher types (`toHaveAttribute`, `toHaveClass` and the rest fail `make typecheck` there), and jsdom's computed style does not report the inline `max-width`, so `toHaveStyle` fails even when the attribute is right.
- AC1 — "the index lists every recipe with a link" in new `apps/gallery/src/docs/recipes-page.test.tsx` (vitest project `docs`): renders `<RecipesIndexPage recipes={recipes} />`; asserts `getAllByRole("heading", { level: 1 })` has length 1 and `h1s[0]?.textContent` `toBe("Page recipes")`, and for each recipe `getByRole("link", { name: recipe.title }).getAttribute("href")` `toBe(\`#/docs/recipes/${recipe.slug}\`)`, `getByText(recipe.description).tagName` `toBe("P")` and `getByText(\`Uses ${recipe.components.join(", ")}\`).tagName` `toBe("P")`. Fails until done because `./recipes-page.tsx` does not exist.
- AC2 — "the settings page shows a sized preview and the published code", same file: renders `<RecipePage recipe={settings} previewWidth="23.4375rem" />`; asserts the `h1` texts outside the group `toEqual(["Settings"])`, the "Preview" tab's `aria-selected` `toBe("true")`, the `getByRole("group", { name: "Settings preview" })` element's `classList.contains("g-preview")` `toBe(true)`, its `style.maxWidth` `toBe("23.4375rem")` and `group.contains(getByRole("heading", { level: 2, name: "Profile" }))` `toBe(true)`; then clicks the "Code" tab with `userEvent` and asserts `getByText("settings.tsx").textContent` `toBe("settings.tsx")` and `container.querySelector("pre code")?.textContent` `toBe(settings.code.trimEnd())`. (`SettingsPage` has its own `h1` "Settings" inside the group, so `getByRole("heading", { level: 1, name: "Settings" })` would find two.) Fails for the same reason.
- AC3 — `describe.each(recipes)("$slug recipe page")` with "renders on the server" asserting `renderToString(<RecipePage recipe={recipe} previewWidth="100%" />)` `toContain(recipe.title)`, and "has one page heading and no accessibility violations" asserting the filtered `h1` count (Build notes 3) `toBe(1)` and `await axeViolations(container)` `toEqual([])`; plus "the index has no accessibility violations" asserting `toEqual([])` for `RecipesIndexPage`. Same file; fails for the same reason.
- AC4 — "an unknown recipe slug resolves to no recipe", same file: asserts `findRecipe(recipes, "/docs/recipes/no-such-recipe")` `toBeUndefined()` and `findRecipe(recipes, "/docs/recipes/settings")?.slug` `toBe("settings")`. Fails for the same reason.
- AC5 — manual (the plugin runs only inside Vite's dev server and has no test harness): with `make gallery` running, open `http://localhost:5173/#/docs/recipes`, change the settings description in `recipes.meta.ts` to end with " (edited)", and see the index show the new text within a few seconds without restarting; revert. Before the change the plugin ignores files outside `components/`, so the page keeps the old text.

## Provides
- `apps/gallery/src/docs/recipes-page.tsx`: `export function RecipesIndexPage({ recipes }: { recipes: RecipeDoc[] })`, `export function RecipePage({ recipe, previewWidth }: { recipe: RecipeDoc; previewWidth: string })`, `export function findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined`.
- `apps/gallery/src/docs/recipes-page.test.tsx` (the AC1 to AC4 tests above).
- Routes `/docs/recipes` and `/docs/recipes/<slug>` in `Page` (`apps/gallery/src/app.tsx`); `DOCS_PAGES` entry `{ path: "/docs/recipes", label: "Page recipes" }` directly after the "Examples" entry.
- The manifest plugin's watch of `packages/styles/src/recipes` (AC5).

## Relies on
- T-0303 — `Manifest` gains `recipes: RecipeDoc[]` (sorted by `slug`); `export interface RecipeDoc extends RecipeMeta { components: string[]; code: string }` and `export interface RecipeMeta { slug: string; title: string; description: string }` exported as types from `packages/styles/src/index.ts`; recipe files at `packages/styles/src/recipes/<slug>.recipe.tsx` each with exactly one exported function component; the `settings` recipe (`SettingsPage`, title "Settings", a `CardTitle level={2}` "Profile").

## Contract
None: gallery only (private app).

## Measurement
- Size: None: this task sets no gallery size budget; the recipe modules are loaded eagerly like component examples.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/manifest.generated.json` imported in the test with an import attribute (`virtual:jp-manifest` exists only in Vite): `import manifest from "../../../../packages/styles/manifest.generated.json" with { type: "json" };` then `const { recipes } = manifest as Manifest;` and `const settings = recipes.find((r) => r.slug === "settings")`, with a `throw` when it is missing (strict null checks).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `apps/gallery/src/docs/examples-page.tsx` (Tabs Preview/Code) and `apps/gallery/src/pages/component-page.tsx` (example glob and sized `g-preview` wrapper), whose structure this task copies; the test copies `apps/gallery/src/docs/pages.test.tsx`. Pre-flighted 2026-11-29 against main after wave 3 (a35c1f2) on a scratch copy: Build notes 2–5 applied verbatim; the six tests in `recipes-page.test.tsx` pass, `make test` passes, `tsc` is clean for every workspace, `make gallery-build` succeeds, and Biome is clean on the touched lines. Three defects found and fixed in this pass: the first draft's tests used jest-dom matchers, which the gallery tsconfig does not type (`tsc` TS2339 on nine lines); `toHaveStyle({ maxWidth })` failed in jsdom although the inline style was set; and `role="group"` on a `div` fails Biome's `useSemanticElements` without the suppression now in Build notes 2. The settings recipe's components list is `AlertDialog, Button, Card, Container, Field, Fieldset, Input, PageHeader, Select, Stack, Switch` (manifest). With this task, T-0302 and T-0314 applied together the gallery's first-load JavaScript measured 899_682 bytes gzipped (893_764 on a35c1f2), inside T-0437's 910_000-byte budget. Executor: sonnet.

## Build notes
1. Read `apps/gallery/src/app.tsx` (`DOCS_PAGES`, `Page`, how `previewWidth` reaches `ComponentPage`), `apps/gallery/src/pages/component-page.tsx` (lines with `import.meta.glob` and `<div className="g-preview" style={{ maxWidth: previewWidth }}>`), `apps/gallery/src/docs/examples-page.tsx`, `apps/gallery/src/ui.tsx` (`PageHeader`, `CodeBlock`, `ErrorBoundary`), `apps/gallery/src/router.ts` (`href`), `apps/gallery/vite-plugin-manifest.ts`, `apps/gallery/src/docs/pages.test.tsx`.
2. `recipes-page.tsx`:
   ```tsx
   import { type RecipeDoc, Tab, Tabs, TabsList, TabsPanel } from "@jplimack/styles";
   import type { ComponentType } from "react";
   import { href } from "../router.ts";
   import { CodeBlock, ErrorBoundary, PageHeader } from "../ui.tsx";

   const RECIPE_ROUTE = /^\/docs\/recipes\/([a-z0-9-]+)$/;

   const recipeModules = import.meta.glob<Record<string, ComponentType>>(
     "../../../../packages/styles/src/recipes/*.recipe.tsx",
     { eager: true },
   );

   function recipeComponent(slug: string): ComponentType | undefined {
     const entry = Object.entries(recipeModules).find(([path]) =>
       path.endsWith(`/${slug}.recipe.tsx`),
     );
     return entry ? Object.values(entry[1])[0] : undefined;
   }

   export function findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined {
     const slug = RECIPE_ROUTE.exec(route)?.[1];
     return recipes.find((recipe) => recipe.slug === slug);
   }

   export function RecipesIndexPage({ recipes }: { recipes: RecipeDoc[] }) {
     return (
       <article>
         <PageHeader
           eyebrow="Docs"
           title="Page recipes"
           lead="Whole pages built only from library components. Each one renders on the server and passes the accessibility suite; copy it, then replace the sample copy and data."
         />
         {recipes.length === 0 ? (
           <p>No recipes yet.</p>
         ) : (
           <ul className="g-list">
             {recipes.map((recipe) => (
               <li key={recipe.slug}>
                 <a href={href(`/docs/recipes/${recipe.slug}`)}>{recipe.title}</a>
                 <p>{recipe.description}</p>
                 <p className="g-meta">{`Uses ${recipe.components.join(", ")}`}</p>
               </li>
             ))}
           </ul>
         )}
       </article>
     );
   }

   export function RecipePage({ recipe, previewWidth }: { recipe: RecipeDoc; previewWidth: string }) {
     const Recipe = recipeComponent(recipe.slug);
     return (
       <article>
         <PageHeader eyebrow="Page recipe" title={recipe.title} lead={recipe.description} />
         <p className="g-meta">{`Uses ${recipe.components.join(", ")}`}</p>
         <Tabs defaultValue="preview" variant="pills">
           <TabsList aria-label={`${recipe.title} recipe view`}>
             <Tab value="preview">Preview</Tab>
             <Tab value="code">Code</Tab>
           </TabsList>
           <TabsPanel value="preview" keepMounted>
             {/* biome-ignore lint/a11y/useSemanticElements: a fieldset adds form semantics and a named section is a landmark that would nest the dashboard recipe's main */}
             <div
               className="g-preview"
               role="group"
               aria-label={`${recipe.title} preview`}
               style={{ maxWidth: previewWidth }}
             >
               <ErrorBoundary>{Recipe ? <Recipe /> : <p>Preview unavailable.</p>}</ErrorBoundary>
             </div>
           </TabsPanel>
           <TabsPanel value="code">
             <CodeBlock code={recipe.code} label={`${recipe.slug}.tsx`} />
           </TabsPanel>
         </Tabs>
       </article>
     );
   }
   ```
   The "Uses" line is a single template literal so it is one text node for AC1's `getByText`. "Preview unavailable." is the fallback for a manifest entry with no module, which T-0303's suite already prevents. The `biome-ignore` comment is required: without it `make lint` fails on `lint/a11y/useSemanticElements` for `role="group"` (the same suppression is used in `theme-picker-page.tsx`).
3. `recipes-page.test.tsx` (write it before step 2; it is Biome-formatted as written):
   ```tsx
   import type { Manifest } from "@jplimack/styles";
   import { render } from "@testing-library/react";
   import { userEvent } from "@testing-library/user-event";
   import { renderToString } from "react-dom/server";
   import { describe, expect, it } from "vitest";
   import manifest from "../../../../packages/styles/manifest.generated.json" with { type: "json" };
   import { axeViolations } from "../../../../tools/axe.ts";
   import { findRecipe, RecipePage, RecipesIndexPage } from "./recipes-page.tsx";

   const { recipes } = manifest as Manifest;
   const found = recipes.find((r) => r.slug === "settings");
   if (!found) throw new Error("no settings recipe");
   const settings = found;

   function pageHeadings(container: HTMLElement): HTMLHeadingElement[] {
     return [...container.querySelectorAll("h1")].filter(
       (h) => !h.closest("[role='group'][aria-label$=' preview']"),
     );
   }

   it("the index lists every recipe with a link", () => {
     const view = render(<RecipesIndexPage recipes={recipes} />);
     const h1s = view.getAllByRole("heading", { level: 1 });
     expect(h1s).toHaveLength(1);
     expect(h1s[0]?.textContent).toBe("Page recipes");
     for (const recipe of recipes) {
       expect(view.getByRole("link", { name: recipe.title }).getAttribute("href")).toBe(
         `#/docs/recipes/${recipe.slug}`,
       );
       expect(view.getByText(recipe.description).tagName).toBe("P");
       expect(view.getByText(`Uses ${recipe.components.join(", ")}`).tagName).toBe("P");
     }
   });

   it("the settings page shows a sized preview and the published code", async () => {
     const user = userEvent.setup();
     const view = render(<RecipePage recipe={settings} previewWidth="23.4375rem" />);
     expect(pageHeadings(view.container).map((h) => h.textContent)).toEqual(["Settings"]);
     expect(view.getByRole("tab", { name: "Preview" }).getAttribute("aria-selected")).toBe("true");
     const group = view.getByRole("group", { name: "Settings preview" });
     expect(group.classList.contains("g-preview")).toBe(true);
     expect(group.style.maxWidth).toBe("23.4375rem");
     expect(group.contains(view.getByRole("heading", { level: 2, name: "Profile" }))).toBe(true);
     await user.click(view.getByRole("tab", { name: "Code" }));
     expect(view.getByText("settings.tsx").textContent).toBe("settings.tsx");
     expect(view.container.querySelector("pre code")?.textContent).toBe(settings.code.trimEnd());
   });

   describe.each(recipes)("$slug recipe page", (recipe) => {
     it("renders on the server", () => {
       expect(renderToString(<RecipePage recipe={recipe} previewWidth="100%" />)).toContain(
         recipe.title,
       );
     });
     it("has one page heading and no accessibility violations", async () => {
       const { container } = render(<RecipePage recipe={recipe} previewWidth="100%" />);
       expect(pageHeadings(container)).toHaveLength(1);
       expect(await axeViolations(container)).toEqual([]);
     });
   });

   it("the index has no accessibility violations", async () => {
     const { container } = render(<RecipesIndexPage recipes={recipes} />);
     expect(await axeViolations(container)).toEqual([]);
   });

   it("an unknown recipe slug resolves to no recipe", () => {
     expect(findRecipe(recipes, "/docs/recipes/no-such-recipe")).toBeUndefined();
     expect(findRecipe(recipes, "/docs/recipes/settings")?.slug).toBe("settings");
   });
   ```
4. `app.tsx`: import `findRecipe`, `RecipePage` and `RecipesIndexPage` from `./docs/recipes-page.tsx`; add `{ path: "/docs/recipes", label: "Page recipes" },` after the "Examples" entry of `DOCS_PAGES`; in `Page`, after `if (route === "/docs/mcp") return <McpPage />;` add `if (route === "/docs/recipes") return <RecipesIndexPage recipes={manifest.recipes} />;` and `const recipe = findRecipe(manifest.recipes, route); if (recipe) return <RecipePage key={recipe.slug} recipe={recipe} previewWidth={previewWidth} />;` (an unknown slug falls through to "Page not found"). `NavLink` is unchanged.
5. `vite-plugin-manifest.ts`: set `SOURCE_PATTERN` to `/\/(components\/[^/]+\/[^/]+\.(meta\.ts|examples\.tsx|tsx|css)|recipes\/[^/]+\.(recipe\.tsx|meta\.ts))$/` (Biome puts the regex on its own line after `const SOURCE_PATTERN =`) and update its comment to name recipes; add `const recipesDir = join(repoRoot, "packages/styles/src/recipes");` after `componentsDir`; in `regenerate`, change the guard to `if (!(file.startsWith(componentsDir) || file.startsWith(recipesDir)) || !SOURCE_PATTERN.test(file)) return;`; add `server.watcher.add(recipesDir);` after `server.watcher.add(componentsDir);`.
6. Browser check (owner's taste: no gradients, glow or glass; structure and type carry it): `make gallery`, then in light and in dark (toggle with the topbar `ThemeToggle`):
   - `http://localhost:5173/#/docs/recipes`: the `ul.g-list` shows "Settings" as a link, its description in body text and "Uses AlertDialog, Button, Card, Container, Field, Fieldset, Input, PageHeader, Select, Stack, Switch" in the muted `g-meta` colour; in dark the link and text stay readable on the dark page background.
   - `http://localhost:5173/#/docs/recipes/settings` with the topbar "Preview width" set to Full width, Tablet · 768 and Phone · 375: the `div.g-preview` frame has the same border, radius and padding as a component preview on `#/components/button`; at Phone · 375 the three cards stack without horizontal overflow and the frame is 23.4375rem wide; in dark the cards use the dark surface and border tokens with no light patches.
   - The "Code" tab: the `settings.tsx` code block scrolls horizontally inside its frame instead of widening the page, in both schemes.
   - `http://localhost:5173/#/docs/recipes/no-such-recipe` shows "Page not found".
   - The sidebar's Docs list shows "Page recipes" after "Examples".
7. Gates, in order: `make fmt` (unsandboxed), `make typecheck`, `make test FILTER=recipes-page`, `make test`, `make gallery-build`, `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run.

## Evidence
- Built by a Sonnet builder from this specification, commit b6dbf17, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-react18`: 2414 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make mcp-inspect`: 12 tools over stdio and http. `make examples-check`: 537 snippets, 0 errors. `make gallery-budget`: within budget. `make test-e2e`: 5 passed. `make test-consumers`: 3 built.
- Browser checks were not run: the owner asked to stop browser testing.
