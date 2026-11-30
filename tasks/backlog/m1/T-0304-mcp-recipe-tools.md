---
id: T-0304
title: Serve page recipes from the MCP server
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0030
implements: []
depends_on: [T-0303, T-0436]
awaits: []
lanes: []
touches: [packages/mcp/src/server.ts, packages/mcp/src/format.ts, packages/mcp/src/tool-docs.ts, packages/mcp/src/server.test.ts, tools/mcp-smoke.ts]
reuses: []
profile: ""
relates_to: [T-0320, T-0301]
derived_from: "the page-recipes draft this was decomposed from — agents fetch dashboard, settings and landing-page compositions from the MCP server"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0303, T-0436]
---

## Outcome
An agent can list the page recipes and fetch one recipe's complete source from the MCP server.

## Out of scope
- Writing recipes — T-0303 (settings), T-0306 to T-0309.
- A `styles://recipes/{name}` resource — not planned; the tools are enough and keep `RESOURCE_DOCS` unchanged.
- The gallery recipe pages — T-0305. The gallery's MCP page lists `TOOL_DOCS` and picks up the two new rows with no edit.
- The HTTP transport and its `--http` flag — T-0300, T-0301 (both done; `tools/mcp-smoke.ts` already runs every `CALLS` entry over stdio and http, so the two new entries are smoked on both).

## Acceptance criteria
- AC1. Given the server over the real manifest, when `styles_list_recipes` is called with no arguments, then the result is not an error and its text is exactly one line per `manifest.recipes` entry, in manifest order, each formatted `- **<title>** (\`<slug>\`): <description>`.
- AC2. Given the server, when `styles_get_recipe` is called with `{ name: "settings" }`, `{ name: "Settings" }` or `{ name: " settings " }`, then the result is not an error and its text starts with `# Settings`, contains `Components: ` followed by the recipe's `components` joined by `, `, contains the recipe's `code` (trailing newline trimmed) inside a ```` ```tsx ```` fence, and contains the three sentences of Build notes 3 (read each component with `styles_get_component`; add `"use client";` in a Next.js App Router file; run `styles_validate_usage` after adapting it).
- AC3. Given `{ name: "carousel-page" }`, when `styles_get_recipe` is called, then `isError` is true and the text is `No recipe named "carousel-page". Available: <slugs joined by ", ">.`, naming every manifest slug. Positive control: AC2's call through the same `call` helper returns `isError` false.
- AC4. Given the server, then (a) `TOOL_DOCS` documents both new tools, so "documents exactly the tools the server registers" in `tool-docs.test.ts` passes; (b) the `build_page` prompt text contains `1. Call styles_list_recipes`; (c) the server instructions contain `For a whole page, start from styles_list_recipes.`; (d) `make mcp-inspect` exits 0 and prints an `ok styles_list_recipes` and an `ok styles_get_recipe` line.

## Cases not decided here
- `name` empty or over `MAX_NAME_LENGTH` (100) — rejected by the zod schema (`min(1).max(MAX_NAME_LENGTH)`), as `styles_get_component` does; the SDK returns the validation error as an `isError` result. Not tested here, as for `styles_get_component`.
- A name matching a recipe title but not its slug (for example "Landing page" for `landing-page`) — matched by the lowercase title comparison in Build notes 2; covered by AC2's `"Settings"` case only for settings, where title and slug agree.
- No recipes — `formatRecipeList([])` returns `No recipes yet.`; unreachable once T-0303 adds settings, so not tested.
- A recipe whose `components` list is empty — impossible: T-0303's AC4 requires `checked` to be non-empty.

## Tests to write first
- AC1 — "lists every recipe" in `packages/mcp/src/server.test.ts` (vitest project `mcp`): `const { text, isError } = await call("styles_list_recipes")`; asserts `isError` `toBe(false)` and `text.split("\n")` `toEqual(manifest.recipes.map((r) => \`- **${r.title}** (\\\`${r.slug}\\\`): ${r.description}\`))`. Fails until done because the tool is not registered: the SDK returns `isError: true` with "Tool styles_list_recipes not found".
- AC2 — "returns a recipe's source with instructions to adapt and validate it (%j)", `it.each(["settings", "Settings", " settings "])`, same file (code in Build notes 7): with `const recipe = manifest.recipes.find((r) => r.slug === "settings")`, asserts `isError` `toBe(false)`, `text.startsWith("# Settings")` `toBe(true)`, and `text` `toContain` each of `` `Components: ${recipe?.components.join(", ")}` ``, `` `\`\`\`tsx\n${recipe?.code.trimEnd()}\n\`\`\`` `` and the three sentences of Build notes 3 verbatim. Fails because the tool is not registered.
- AC3 — "reports an unknown recipe and names the valid ones", same file: asserts `isError` `toBe(true)` and `text` `toBe(\`No recipe named "carousel-page". Available: ${manifest.recipes.map((r) => r.slug).join(", ")}.\`)`. Fails because the not-registered error text differs.
- AC4 — "the build_page prompt and the instructions start from a recipe", same file: `const result = await client.getPrompt({ name: "build_page", arguments: { goal: "team settings" } }); const first = result.messages[0]?.content;` asserts `first?.type === "text" ? first.text : ""` `toContain("1. Call styles_list_recipes")` and `client.getInstructions()` `toContain("For a whole page, start from styles_list_recipes.")`. Fails because neither text mentions recipes today. Part (a) is the existing `tool-docs.test.ts` test, which fails after the tools are registered and before `TOOL_DOCS` is updated; part (d) is `make mcp-inspect`, which fails with `mcp-smoke does not call: styles_list_recipes, styles_get_recipe` until `CALLS` is updated.

## Provides
- MCP tools `styles_list_recipes` (input `{}`) and `styles_get_recipe` (input `{ name: string }`, 1 to 100 characters), both annotated `READ_ONLY`.
- `export function formatRecipe(recipe: RecipeDoc): string` and `export function formatRecipeList(recipes: RecipeDoc[]): string` in `packages/mcp/src/format.ts`.
- `TOOL_DOCS` entries for both tools; `CALLS` entries in `tools/mcp-smoke.ts`: `["styles_list_recipes", {}]`, `["styles_get_recipe", { name: "settings" }]`.

## Relies on
- T-0436 — `tools/mcp-smoke.ts` started through `waitForListening(child: ChildProcess, timeoutMs: number): Promise<string>`, the version of the file whose `CALLS` list this task extends (both tasks edit it).
- T-0303 — `Manifest` gains `recipes: RecipeDoc[]` (sorted by `slug`), `export interface RecipeDoc extends RecipeMeta { components: string[]; code: string }` with `export interface RecipeMeta { slug: string; title: string; description: string }`, both exported as types from `packages/styles/src/index.ts`; the `settings` recipe (title "Settings").

## Contract
Two new MCP tools; the `build_page` prompt text and the server `instructions` change wording. Additive; no tool, resource, prompt or argument is removed or renamed.

## Measurement
- Benchmark: None: lookups over in-memory data.
- Eval gate: None.

## Telemetry
None: the server logs nothing per call.

## Fixtures
The real manifest, imported as in `server.test.ts`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `styles_get_component` and `styles_list_components` in `packages/mcp/src/server.ts`, whose registration, lookup and failure text this task copies. Pre-flighted 2026-11-29 against main after wave 3 (a35c1f2) on a scratch copy: `findComponent`, `text`, `failure`, `READ_ONLY` and `MAX_NAME_LENGTH = 100` exist in `server.ts`; `format.ts` imports `type { BrandData, ComponentDoc, PartDoc, TokenRecord }` from `@jplimack/styles`, which exports `RecipeDoc`; the SDK (1.32.2) `Client` has `getInstructions(): string | undefined`; `server.test.ts` has the `call` helper and a module-level `client`; `tools/mcp-smoke.ts` fails with `mcp-smoke does not call: …` for an unsmoked tool. Build notes 2–6 and the tests in Build notes 7 applied: `make test FILTER=server` 40 passed, `make test FILTER=tool-docs` 4 passed, `make test` all passed, `tsc` clean, `make mcp-inspect` prints `ok styles_list_recipes` and `ok styles_get_recipe` over stdio and http and reports 12 tools. The manifest has one recipe (`settings`) today. Executor: sonnet.

## Build notes
1. Read `packages/mcp/src/server.ts` (`styles_get_component` for lookup, `failure`, `text`, `READ_ONLY`, `MAX_NAME_LENGTH`; `styles_get_voice` for a tool with `inputSchema: {}`), `format.ts`, `tool-docs.ts`, `tool-docs.test.ts`, `tools/mcp-smoke.ts`.
2. In `createStylesServer`, after `findComponent`: `const findRecipe = (name: string) => { const needle = name.trim().toLowerCase(); return manifest.recipes.find((recipe) => recipe.slug === needle || recipe.title.toLowerCase() === needle); };`. Register both tools directly after `styles_get_component`:
   - `styles_list_recipes`: `title: "List page recipes"`, `description: "List page recipes: whole pages (dashboard, settings, landing page and more) built only from library components. Start a new page from the closest one."`, `inputSchema: {}`, `annotations: READ_ONLY`, handler `async () => text(formatRecipeList(manifest.recipes))`.
   - `styles_get_recipe`: `title: "Get page recipe"`, `description: "Full source of one page recipe, with the components it uses."`, `inputSchema: { name: z.string().min(1).max(MAX_NAME_LENGTH).describe("Recipe slug or title, e.g. settings") }`, `annotations: READ_ONLY`, handler: `const recipe = findRecipe(name); return recipe ? text(formatRecipe(recipe)) : failure(\`No recipe named "${name}". Available: ${manifest.recipes.map((r) => r.slug).join(", ")}.\`);`. Add `formatRecipe` and `formatRecipeList` to the `./format.ts` import.
3. In `format.ts`, add `type RecipeDoc` to the `@jplimack/styles` type import and, after `formatComponentList`:
   ```ts
   export function formatRecipe(recipe: RecipeDoc): string {
     return [
       `# ${recipe.title}`,
       recipe.description,
       `Components: ${recipe.components.join(", ")}`,
       "Read each component with styles_get_component before changing its props.",
       `\`\`\`tsx\n${recipe.code.trimEnd()}\n\`\`\``,
       'In a Next.js App Router app, put "use client"; at the top of the file that holds this page, because it uses interactive components.',
       "Replace the sample copy and data with the app's own, then run styles_validate_usage on the result and fix every issue.",
     ].join("\n\n");
   }

   export function formatRecipeList(recipes: RecipeDoc[]): string {
     if (recipes.length === 0) return "No recipes yet.";
     return recipes
       .map((recipe) => `- **${recipe.title}** (\`${recipe.slug}\`): ${recipe.description}`)
       .join("\n");
   }
   ```
   The three sentences AC2 checks are the 4th, 6th and 7th array items, verbatim.
4. `TOOL_DOCS`, inserted after `styles_get_component`: `{ name: "styles_list_recipes", purpose: "Lists the page recipes: complete pages composed only of library components.", examplePrompt: "Which page recipes does @jplimack/styles have?" }` and `{ name: "styles_get_recipe", purpose: "Returns one recipe's source and the components it uses, ready to adapt.", examplePrompt: "Start our settings page from the library's settings recipe." }`.
5. `build_page` prompt: the text after the goal becomes `\n\n1. Call styles_list_recipes; if one is close to the goal, call styles_get_recipe and start from it.\n2. Call styles_list_components and pick the components that fit.\n3. Call styles_get_component for each one and follow its props, examples and accessibility notes exactly.\n4. Use var(--jp-*) tokens for all colours, spacing, radii and fonts; never hard-code values.\n5. Call styles_get_voice and write the copy to match.\n6. Call styles_validate_usage on the finished TSX and fix every issue it reports.`. Server `instructions`: insert ` For a whole page, start from styles_list_recipes.` after the first sentence, `Reference for the @jplimack/styles React design system.`
6. `tools/mcp-smoke.ts`: add the two `CALLS` entries from Provides after `["styles_get_component", { name: "Button" }]`.
7. The tests (write these first; they go inside the existing `describe("styles MCP server", …)` block of `packages/mcp/src/server.test.ts`, as its last tests; `manifest`, `call` and `client` are already in scope). In `server.ts`, write the `styles_get_recipe` `name` schema over five lines (`z` / `.string()` / `.min(1)` / `.max(MAX_NAME_LENGTH)` / `.describe(…)`) as `styles_get_component` does; Biome requires it.
   ```ts
   it("lists every recipe", async () => {
     const { text, isError } = await call("styles_list_recipes");
     expect(isError).toBe(false);
     expect(text.split("\n")).toEqual(
       manifest.recipes.map((r) => `- **${r.title}** (\`${r.slug}\`): ${r.description}`),
     );
   });

   it.each(["settings", "Settings", " settings "])(
     "returns a recipe's source with instructions to adapt and validate it (%j)",
     async (name) => {
       const recipe = manifest.recipes.find((r) => r.slug === "settings");
       const { text, isError } = await call("styles_get_recipe", { name });
       expect(isError).toBe(false);
       expect(text.startsWith("# Settings")).toBe(true);
       expect(text).toContain(`Components: ${recipe?.components.join(", ")}`);
       expect(text).toContain(`\`\`\`tsx\n${recipe?.code.trimEnd()}\n\`\`\``);
       expect(text).toContain(
         "Read each component with styles_get_component before changing its props.",
       );
       expect(text).toContain(
         'In a Next.js App Router app, put "use client"; at the top of the file that holds this page, because it uses interactive components.',
       );
       expect(text).toContain(
         "Replace the sample copy and data with the app's own, then run styles_validate_usage on the result and fix every issue.",
       );
     },
   );

   it("reports an unknown recipe and names the valid ones", async () => {
     const { text, isError } = await call("styles_get_recipe", { name: "carousel-page" });
     expect(isError).toBe(true);
     expect(text).toBe(
       `No recipe named "carousel-page". Available: ${manifest.recipes.map((r) => r.slug).join(", ")}.`,
     );
   });

   it("the build_page prompt and the instructions start from a recipe", async () => {
     const result = await client.getPrompt({
       name: "build_page",
       arguments: { goal: "team settings" },
     });
     const first = result.messages[0]?.content;
     expect(first?.type === "text" ? first.text : "").toContain("1. Call styles_list_recipes");
     expect(client.getInstructions()).toContain("For a whole page, start from styles_list_recipes.");
   });
   ```
8. Gates, in order: `make fmt` (unsandboxed), `make typecheck`, `make test FILTER=server`, `make test FILTER=tool-docs`, `make test`, `make mcp-inspect`, `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run.

## Evidence
- Built by a Sonnet builder from this specification, commit b6dbf17, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-react18`: 2414 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make mcp-inspect`: 12 tools over stdio and http. `make examples-check`: 537 snippets, 0 errors. `make gallery-budget`: within budget. `make test-e2e`: 5 passed. `make test-consumers`: 3 built.
- Browser checks were not run: the owner asked to stop browser testing.
