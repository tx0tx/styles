---
id: T-0303
title: Generate page recipes into the manifest, starting with a settings page
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0030
implements: []
depends_on: [T-0311]
awaits: []
lanes: []
touches: [packages/styles/src/internal/define.ts, packages/styles/src/index.ts, packages/styles/src/recipes/recipes.meta.ts, packages/styles/src/recipes/settings.recipe.tsx, packages/styles/src/recipes/recipes.test.tsx, packages/styles/tsconfig.build.json, packages/styles/manifest.generated.json, tools/manifest.ts, tools/lib.ts, tools/pack-check.ts, packages/mcp/src/recipes.test.ts]
reuses: [T-0311]
profile: ""
relates_to: [T-0304, T-0305, T-0314]
derived_from: "the page-recipes draft this was decomposed from; ADR-0004 — the manifest drives the gallery, the MCP server and the generated tests"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0311]
---

## Outcome
The manifest carries tested, paste-ready page recipes, so the MCP server and the gallery can serve a whole page composed only of library components.

## Out of scope
- MCP tools that serve recipes — T-0304.
- The gallery recipe pages, and the browser check of the settings recipe — T-0305.
- The other recipes: dashboard T-0306, landing page T-0307, sign-in T-0308, resource list T-0309.
- Typechecking the published (rewritten-import) recipe code against the built package — T-0314.

## Acceptance criteria
- AC1. Given `packages/styles/src/recipes/settings.recipe.tsx` and its entry in `recipes.meta.ts`, when `make generate` runs, then `manifest.generated.json` has `recipes: [{ slug: "settings", title: "Settings", description, components, code }]` where every `from "<specifier>"` in `code` is `@jplimack/styles`, `@jplimack/styles/charts`, `@jplimack/styles/charts/financial`, `react` or `lucide-react`, and `components` is exactly `["AlertDialog", "Button", "Card", "Container", "Field", "Fieldset", "Input", "PageHeader", "Select", "Stack", "Switch"]` (component names, not part names such as `CardTitle`, sorted).
- AC2. Given (a) a `*.recipe.tsx` file with no entry in `recipes.meta.ts`, (b) an entry with no file, or (c) a recipe file with two `export function`s, when `bin/node-v26.13.1-*/bin/node tools/manifest.ts` (the pinned node; `node` on PATH may be another version) runs, then it exits 1 and prints respectively (a) `error: recipes/<file> has no entry in recipes.meta.ts`, (b) `error: recipes.meta.ts lists "<slug>", but recipes/<slug>.recipe.tsx does not exist`, (c) `error: <file> must export exactly one \`export function Name()\`, found 2`. Positive control: with the one valid recipe it exits 0 and its last line ends `, 1 recipes`.
- AC3. Given `packages/styles/src/recipes/recipes.test.tsx`, when `make test` runs, then every manifest recipe renders with `renderToString` to a non-empty string, renders on the client with zero axe violations, and the suite fails if a `*.recipe.tsx` file is missing from `manifest.recipes` or a manifest recipe has no file.
- AC4. Given every manifest recipe, when `validateUsage(manifest, recipe.code)` runs, then `issues` and `unparsed` are `[]` and `checked` is not empty.
- AC5. Given `make pack-check`, then no `recipes/` file is in `packages/styles/dist`.

## Cases not decided here
- Zero recipes — the generator accepts an empty `recipes.meta.ts`; the AC3/AC4 loops then run no cases. Not reachable after this task.
- Recipe order — decided here: sorted by `slug` (AC3's file-list test compares with sorted file names).
- Zero `export function`s — `readExampleFile`'s existing "must export at least one" failure, naming the file; not a separate criterion.
- Charts in recipes — none of the five planned recipes uses a chart entry point; the import rewrite already handles `@jplimack/styles/charts` through `pathOf` if one does later.
- Hooks imported by relative path (T-0306 imports `useMediaQuery` from `../hooks/use-media-query.ts`) — published as an import from `@jplimack/styles` (T-0311's guard checks the main entry exports it) and left out of `components` because `componentOf` has no entry for it.

## Tests to write first
- AC3 — new `packages/styles/src/recipes/recipes.test.tsx`, vitest project `styles`: "lists every recipe file" asserts `manifest.recipes.map((r) => r.slug)` `toEqual` the sorted glob file names with `./` and `.recipe.tsx` stripped (`["settings"]`); per recipe, "renders on the server" asserts `renderToString(<Recipe />)` `not.toBe("")` and "renders on the client without accessibility violations" asserts `await axeViolations(container)` `toEqual([])`. Fails until done because `manifest.recipes` is undefined (TypeError in `manifest.recipes.map` and `describe.each`).
- AC1 — same file: "has an expected-components row for every recipe" asserts `Object.keys(EXPECTED_COMPONENTS).sort()` `toEqual` the manifest slugs; per recipe, "uses at least its expected components" asserts `recipe.components` `toEqual(expect.arrayContaining(EXPECTED_COMPONENTS[recipe.slug]))` and "imports only public entry points" asserts every `from "<specifier>"` specifier `toMatch(/^(@jplimack\/styles(\/charts(\/financial)?)?|react|lucide-react)$/)`; "lists settings components by component name, sorted" asserts the settings recipe's `components` `toEqual` the AC1 list. Later recipe tasks add their `EXPECTED_COMPONENTS` row first. Fails because `manifest.recipes` is undefined.
- AC4 — new `packages/mcp/src/recipes.test.ts`, vitest project `mcp`: per recipe, "passes styles_validate_usage" asserts `issues` `toEqual([])`, `unparsed` `toEqual([])` and `checked.length` `toBeGreaterThan(0)`. Fails because `manifest.recipes` is undefined.
- AC2 — manual, no committed test (the generator has no test harness): three runs of `bin/node-v26.13.1-*/bin/node tools/manifest.ts`, each reverted afterwards: (a) copy `settings.recipe.tsx` to `orphan.recipe.tsx`; (b) add `{ slug: "missing", title: "Missing", description: "x" }` to `recipes.meta.ts`; (c) append a second `export function Extra() { return null; }` to `settings.recipe.tsx`. Each must exit 1 with the AC2 message; then the clean run exits 0. Before the generator change each run exits 0 (recipes are ignored), so all three fail first.
- AC5 — `make pack-check`: Build notes 3 extends `FORBIDDEN_IN_DIST` first and runs `make pack-check`, which must report `@jplimack/styles: dist/recipes/settings.recipe.js should not ship`; after the `tsconfig.build.json` exclude it exits 0.

## Provides
- Types in `packages/styles/src/internal/define.ts`, exported from `packages/styles/src/index.ts` as `type RecipeMeta` and `type RecipeDoc`:
  - `export interface RecipeMeta { slug: string; title: string; description: string }`
  - `export interface RecipeDoc extends RecipeMeta { components: string[]; code: string }`
  - `Manifest` gains `recipes: RecipeDoc[]` (sorted by `slug`).
- `packages/styles/src/recipes/recipes.meta.ts`: `export default [{ slug: "settings", title: "Settings", description: "Profile, notification and account settings in three cards, with a confirmed account deletion." }] satisfies RecipeMeta[];` (Build notes 5); each later recipe task appends one `{ slug, title, description }` object literal to the array (registration pattern).
- The recipe file convention: `packages/styles/src/recipes/<slug>.recipe.tsx` holds exactly one `export function <PascalName>()` with no props; library names are imported by relative path (`../components/<slug>/<slug>.tsx`, or `../hooks/<file>.ts` for an exported hook); the only package imports are `react` and `lucide-react`; module-level `const` declarations sit between the imports and the function (the generator copies the ones the function uses); no `"use client"` directive.
- `export const RECIPES_DIR = join(SRC_DIR, "recipes");` in `tools/lib.ts`.
- In `tools/manifest.ts`: `function readExampleFile(file: string, label: string, pathOf: Map<string, string>): ExampleDoc[]` (the old `readExamples` body, including T-0311's guard; `readExamples(slug, pathOf)` stays as a wrapper) and `const componentOf: Map<string, string>` (part name → component name).
- The `settings` recipe: `SettingsPage` in `packages/styles/src/recipes/settings.recipe.tsx`, entry `{ slug: "settings", title: "Settings", description: "Profile, notification and account settings in three cards, with a confirmed account deletion." }`.
- `packages/styles/src/recipes/recipes.test.tsx` with `const EXPECTED_COMPONENTS: Record<string, string[]>` (one row per recipe) and the per-recipe suites, and `packages/mcp/src/recipes.test.ts`; both cover every later recipe, so a later recipe task adds only its table row (and any recipe-specific test) to `recipes.test.tsx`.

## Relies on
- T-0311 — the export guard in `tools/manifest.ts` `readExamples` (fails with `error: <label> imports <Name>, which <entry specifier> does not export`, using `entryExports: Map<string, Set<string>>`), which this task moves into `readExampleFile` so a recipe cannot publish a name the package does not export.

## Contract
`Manifest` gains a required `recipes: RecipeDoc[]`; new exported types `RecipeMeta` and `RecipeDoc`. Additive for every reader of `manifest.json` and of the `Manifest` type; code that constructs a `Manifest` object by hand must add `recipes` (only `tools/manifest.ts` does, changed here). No export, prop, token, class or CSS variable is removed or renamed: not a breaking change.

## Measurement
- Size: `manifest.generated.json` ships in the package but has no budget; it grows by the recipe source (provisional estimate ~5 kB per recipe, no evidence yet). None set.
- Eval gate: None.

## Telemetry
None: a UI library emits none.

## Fixtures
The settings recipe is its own fixture.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: the first recipe; its test file copies the structure of `packages/styles/src/manifest.test.tsx` and later recipe tasks follow this task.

Pre-flighted 2026-11-29 against main after wave 2 (T-0311's guard is in `readExamples`, message `${slug}.examples.tsx imports ${bare}, which ${from} does not export`). Build notes 2–8 were applied verbatim to a copy of main with the pinned Node 26.13.1: `tools/manifest.ts` prints `manifest: 148 components, 536 examples, 1 recipes`; the settings recipe's `components` is exactly the AC1 list and its `code` imports only `@jplimack/styles`; the three AC2 runs exit 1 with the AC2 messages and the clean run exits 0; `recipes.test.tsx` and `packages/mcp/src/recipes.test.ts` pass (8 tests); the whole vitest suite passes apart from two environment-only failures of the copy (symlinked `node_modules`); `tsc` for `packages/styles`, `packages/mcp`, `packages/cli`, `apps/gallery` and `tools` is clean; `tsc -p packages/styles/tsconfig.build.json --listFilesOnly` lists no recipe file; only `manifest.generated.json` changes among generated files. Biome reports formatting only (the `SETTINGS_COMPONENTS` array and the long `throw` line in `recipes.test.tsx`), which `make fmt` fixes.

## Build notes
1. Read `tools/manifest.ts` end to end, `tools/lib.ts`, `packages/styles/src/internal/define.ts`, `packages/styles/src/index.ts` (where `Manifest` is exported), `packages/styles/src/manifest.test.tsx` (copy its glob and render pattern), `packages/mcp/src/server.test.ts` (copy its JSON imports and the `as StylesData` cast), `apps/gallery/src/docs/examples/settings-section.tsx` (the `Field` render-function wiring), `.claude/skills/new-component/references/contract.md` (example rules).
2. Types: add `RecipeMeta` and `RecipeDoc` (Provides) to `define.ts` after `ComponentDoc`, add `recipes: RecipeDoc[];` to `Manifest`, and add `type RecipeDoc,` and `type RecipeMeta,` to the `./internal/define.ts` export list in `index.ts` (alphabetical, after `type PropDoc`). Add `RECIPES_DIR` to `tools/lib.ts`.
3. Build exclusion, in this order: change `FORBIDDEN_IN_DIST` in `tools/pack-check.ts` to `/\.(test|examples|meta|recipe)\.(js|d\.ts)$/`; after the recipe file exists (step 6) run `make pack-check` and see AC5 fail; then add `"src/**/*.recipe.tsx"` to `packages/styles/tsconfig.build.json` `exclude` (`recipes.meta.ts` is already excluded by `src/**/*.meta.ts`) and see it pass.
4. Generator (`tools/manifest.ts`), exactly these edits (applied to a copy of main and run on 2026-11-29: `manifest: 148 components, 536 examples, 1 recipes`):
   - Imports: `existsSync, readdirSync, readFileSync, writeFileSync` from `node:fs`; add `type RecipeDoc,` and `type RecipeMeta,` after `type PropDoc,` in the `define.ts` import; add `RECIPES_DIR` to the `./lib.ts` import (Biome sorts the list: `COMPONENTS_DIR, componentSlugs, fail, loadMeta, RECIPES_DIR, SRC_DIR, STYLES_DIR`).
   - Split `readExamples`: keep its `` const file = join(COMPONENTS_DIR, slug, `${slug}.examples.tsx`); `` line and the `existsSync` check after it and make its third line `` return readExampleFile(file, `${slug}.examples.tsx`, pathOf); ``. Directly below it add `/** Splits a file into one self-contained snippet per exported function. */` and `function readExampleFile(file: string, label: string, pathOf: Map<string, string>): ExampleDoc[] {` whose body is the rest of the old `readExamples` body, starting at `const source = readFileSync(file, "utf8");`. In that body change the two messages that name the file: `` fail(`${slug}.examples.tsx imports ${bare}, which ${from} does not export`) `` becomes `` fail(`${label} imports ${bare}, which ${from} does not export`) `` and `` fail(`${slug}.examples.tsx must export at least one \`export function Name()\``) `` becomes `` fail(`${label} must export at least one \`export function Name()\``) ``. Component messages are unchanged because `label` is `${slug}.examples.tsx`.
   - Directly after the `pathOf` loop add:
     ```ts
     /** The component each exported part belongs to. */
     const componentOf = new Map<string, string>();
     for (const meta of metas.values()) {
       for (const part of meta.parts ?? [meta.name]) componentOf.set(part, meta.name);
     }
     ```
   - Replace `const manifest: Manifest = { package: PACKAGE_NAME, components };` (keep the `components.sort` line above it) with:
     ```ts
     const RECIPE_SUFFIX = ".recipe.tsx";
     const recipeMetas = (
       (await import(join(RECIPES_DIR, "recipes.meta.ts"))) as { default: RecipeMeta[] }
     ).default;
     const recipeFiles = readdirSync(RECIPES_DIR)
       .filter((file) => file.endsWith(RECIPE_SUFFIX))
       .sort();
     for (const file of recipeFiles) {
       const slug = file.slice(0, -RECIPE_SUFFIX.length);
       if (!recipeMetas.some((meta) => meta.slug === slug))
         fail(`recipes/${file} has no entry in recipes.meta.ts`);
     }
     const recipes: RecipeDoc[] = [];
     for (const meta of recipeMetas) {
       const file = `${meta.slug}${RECIPE_SUFFIX}`;
       if (!recipeFiles.includes(file))
         fail(`recipes.meta.ts lists "${meta.slug}", but recipes/${file} does not exist`);
       const docs = readExampleFile(join(RECIPES_DIR, file), file, pathOf);
       const [doc] = docs;
       if (docs.length !== 1 || !doc)
         fail(`${file} must export exactly one \`export function Name()\`, found ${docs.length}`);
       const used: string[] = [];
       for (const match of doc.code.matchAll(IMPORT_PATTERN)) {
         if (!(match[3] ?? "").startsWith(PACKAGE_NAME)) continue;
         for (const name of (match[2] ?? "").split(",")) {
           const component = componentOf.get(name.trim());
           if (component) used.push(component);
         }
       }
       recipes.push({ ...meta, components: [...new Set(used)].sort(), code: doc.code });
     }
     recipes.sort((a, b) => a.slug.localeCompare(b.slug));

     const manifest: Manifest = { package: PACKAGE_NAME, components, recipes };
     ```
   - In the final `console.log`, change the template's ending `` examples` `` to `` examples, ${recipes.length} recipes` ``.
5. `recipes.meta.ts`:
   ```ts
   import type { RecipeMeta } from "../internal/define.ts";

   export default [
     {
       slug: "settings",
       title: "Settings",
       description:
         "Profile, notification and account settings in three cards, with a confirmed account deletion.",
     },
   ] satisfies RecipeMeta[];
   ```
6. `settings.recipe.tsx` — imports, one per component file, sorted by path: `AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger` from `../components/alert-dialog/alert-dialog.tsx`; `Button` from `../components/button/button.tsx`; `Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle` from `../components/card/card.tsx`; `Container` from `../components/container/container.tsx`; `Field, FieldHint, FieldLabel` from `../components/field/field.tsx`; `Fieldset, FieldsetLegend` from `../components/fieldset/fieldset.tsx`; `Input` from `../components/input/input.tsx`; `PageHeader` from `../components/page-header/page-header.tsx`; `Select` from `../components/select/select.tsx`; `Stack` from `../components/stack/stack.tsx`; `Switch` from `../components/switch/switch.tsx`. Then:
   ```tsx
   const DIGEST_OPTIONS = [
     { value: "daily", label: "Every day" },
     { value: "weekly", label: "Every Monday" },
     { value: "never", label: "Never" },
   ];

   export function SettingsPage() {
     return (
       <Container size="md">
         <Stack gap="8">
           <PageHeader
             title="Settings"
             description="Manage your profile, notifications and account."
           />
           <Card>
             <CardHeader>
               <CardTitle level={2}>Profile</CardTitle>
             </CardHeader>
             <CardContent>
               <Stack gap="4">
                 <Field>
                   {(control) => (
                     <>
                       <FieldLabel>Display name</FieldLabel>
                       <Input defaultValue="Ada Lovelace" autoComplete="name" {...control} />
                     </>
                   )}
                 </Field>
                 <Field>
                   {(control) => (
                     <>
                       <FieldLabel>Email</FieldLabel>
                       <Input
                         type="email"
                         defaultValue="ada@example.com"
                         autoComplete="email"
                         {...control}
                       />
                       <FieldHint>We send receipts and security alerts here.</FieldHint>
                     </>
                   )}
                 </Field>
               </Stack>
             </CardContent>
             <CardFooter>
               <Button>Save profile</Button>
             </CardFooter>
           </Card>
           <Card>
             <CardHeader>
               <CardTitle level={2}>Notifications</CardTitle>
             </CardHeader>
             <CardContent>
               <Stack gap="6">
                 <Fieldset>
                   <FieldsetLegend>Email me when</FieldsetLegend>
                   <Stack gap="3">
                     <Switch defaultChecked>Someone comments on my work</Switch>
                     <Switch defaultChecked>A teammate joins</Switch>
                     <Switch>Weekly summary</Switch>
                   </Stack>
                 </Fieldset>
                 <Field>
                   {(control) => (
                     <>
                       <FieldLabel>Digest</FieldLabel>
                       <Select {...control} items={DIGEST_OPTIONS} defaultValue="weekly" />
                     </>
                   )}
                 </Field>
               </Stack>
             </CardContent>
           </Card>
           <Card>
             <CardHeader>
               <CardTitle level={2}>Danger zone</CardTitle>
               <CardDescription>
                 Deleting your account removes every project and cannot be undone.
               </CardDescription>
             </CardHeader>
             <CardFooter>
               <AlertDialog>
                 <AlertDialogTrigger render={<Button tone="danger" variant="outline" />}>
                   Delete account
                 </AlertDialogTrigger>
                 <AlertDialogContent>
                   <AlertDialogHeader>
                     <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                     <AlertDialogDescription>
                       This removes your projects, files and billing history. You cannot undo it.
                     </AlertDialogDescription>
                   </AlertDialogHeader>
                   <AlertDialogFooter>
                     <AlertDialogCancel>Keep account</AlertDialogCancel>
                     <AlertDialogAction>Delete account</AlertDialogAction>
                   </AlertDialogFooter>
                 </AlertDialogContent>
               </AlertDialog>
             </CardFooter>
           </Card>
         </Stack>
       </Container>
     );
   }
   ```
   Heading outline: `h1` Settings (PageHeader's default `level` 1), `h2` per card. No hard-coded colours or spacing.
7. `recipes.test.tsx`:
   ```tsx
   import { render } from "@testing-library/react";
   import type { ComponentType } from "react";
   import { renderToString } from "react-dom/server";
   import { describe, expect, it } from "vitest";
   import { axeViolations } from "../../../../tools/axe.ts";
   import manifest from "../../manifest.generated.json" with { type: "json" };

   const RECIPE_SUFFIX = ".recipe.tsx";
   const PUBLIC_SPECIFIER = /^(@jplimack\/styles(\/charts(\/financial)?)?|react|lucide-react)$/;
   const SETTINGS_COMPONENTS = [
     "AlertDialog", "Button", "Card", "Container", "Field", "Fieldset",
     "Input", "PageHeader", "Select", "Stack", "Switch",
   ];
   /** Components each recipe must use. A new recipe adds its row before its file. */
   const EXPECTED_COMPONENTS: Record<string, string[]> = {
     settings: ["Card", "Field", "PageHeader", "Switch"],
   };

   const recipeModules = import.meta.glob<Record<string, ComponentType>>("./*.recipe.tsx", {
     eager: true,
   });

   function recipeComponent(slug: string): ComponentType {
     const module = recipeModules[`./${slug}${RECIPE_SUFFIX}`];
     const Recipe = module ? Object.values(module)[0] : undefined;
     if (!Recipe) throw new Error(`manifest lists recipe ${slug} but ./${slug}${RECIPE_SUFFIX} exports nothing`);
     return Recipe;
   }

   describe("recipes", () => {
     it("lists every recipe file", () => {
       const files = Object.keys(recipeModules)
         .map((path) => path.slice("./".length, -RECIPE_SUFFIX.length))
         .sort();
       expect(manifest.recipes.map((recipe) => recipe.slug)).toEqual(files);
     });

     it("has an expected-components row for every recipe", () => {
       expect(Object.keys(EXPECTED_COMPONENTS).sort()).toEqual(
         manifest.recipes.map((recipe) => recipe.slug),
       );
     });

     it("lists settings components by component name, sorted", () => {
       const settings = manifest.recipes.find((recipe) => recipe.slug === "settings");
       expect(settings?.components).toEqual(SETTINGS_COMPONENTS);
     });
   });

   describe.each(manifest.recipes)("recipe $slug", (recipe) => {
     const Recipe = recipeComponent(recipe.slug);

     it("uses at least its expected components", () => {
       expect(recipe.components).toEqual(
         expect.arrayContaining(EXPECTED_COMPONENTS[recipe.slug] ?? [`no row for ${recipe.slug}`]),
       );
     });

     it("imports only public entry points", () => {
       for (const match of recipe.code.matchAll(/from "([^"]+)"/g)) {
         expect(match[1], recipe.slug).toMatch(PUBLIC_SPECIFIER);
       }
     });

     it("renders on the server", () => {
       expect(renderToString(<Recipe />)).not.toBe("");
     });

     it("renders on the client without accessibility violations", async () => {
       const { container } = render(<Recipe />);
       expect(await axeViolations(container)).toEqual([]);
     });
   });
   ```
   Let Biome's formatting rules shape the arrays (2-space indent, 100 columns).
8. `packages/mcp/src/recipes.test.ts`:
   ```ts
   import type { Manifest } from "@jplimack/styles";
   import { describe, expect, it } from "vitest";
   import manifest from "../../styles/manifest.generated.json" with { type: "json" };
   import { validateUsage } from "./validate.ts";

   const typed = manifest as Manifest;

   describe.each(typed.recipes)("recipe $slug", (recipe) => {
     it("passes styles_validate_usage", () => {
       const { checked, unparsed, issues } = validateUsage(typed, recipe.code);
       expect(issues).toEqual([]);
       expect(unparsed).toEqual([]);
       expect(checked.length).toBeGreaterThan(0);
     });
   });
   ```
9. Gates, in order: `make generate`, `make fmt` (unsandboxed), `make typecheck`, `make test FILTER=recipes`, `make test`, `make pack-check`, `make test-react18` (unsandboxed: it runs `pnpm install`), `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run. `make generate-check` compares against the git index, so the builder does not run it; the lead runs it after staging the change.

## Evidence
- Built by a Sonnet builder from this specification, commit ff1f9cd, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2386 passed. `make test-react18`: 2386 passed.
- `make pack-check`: pass. `make test-consumers`: 3 built. `make mcp-inspect`: stdio and http ok. `make agent-verify-check`: pass. `make test-e2e`: 4 passed. `make generate-check`: pass.
- The independent review of this wave was stopped at the owner's request before it reported.
