---
id: T-0314
title: Every published example and recipe compiles in a consumer app
kind: bug
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0033
implements: []
depends_on: [T-0311, T-0313, T-0303]
awaits: []
lanes: []
touches: [tools/manifest.ts, tools/examples-check.ts, Makefile, .github/workflows/ci.yml, packages/styles/src/manifest.test.tsx, packages/styles/manifest.generated.json]
reuses: [T-0313]
profile: ""
relates_to: [T-0320]
derived_from: "Found while grooming T-0033: the DataTable examples publish code that uses DataTableColumn and Badge without importing them"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0303, T-0311, T-0313]
---

## Outcome
An agent can paste any example or recipe the MCP server returns into an app and it compiles, because `make examples-check` typechecks every published snippet against the built package in CI.

## Out of scope
- Names the entry point does not export — fixed and guarded by T-0311.
- Rendering and axe — the generated suites (`manifest.test.tsx`, `recipes.test.tsx`).
- Gallery docs examples under `apps/gallery/src/docs/examples/` — written with real imports and typechecked by `make typecheck` already.
- Editing any `*.examples.tsx` file: the generator change alone makes every snippet compile (pre-flight: 0 errors over 537 snippets).

## Acceptance criteria
- AC1. Given the built package, when `make examples-check` runs, then it typechecks one snippet per `components[].examples[]` and per `recipes[]` in `manifest.generated.json` with `builtPackagePaths()`, prints `examples-check: N snippets, 0 errors` as its last line, and exits 0. Positive control: before the generator change in Build notes 4, the same command exits 2 (the script exits 1; make prints `Error 1` and exits 2) and prints the line `data-table-invoices-with-search-and-selection:63: Cannot find name 'DataTableColumn'.`
- AC2. Given `data-table.examples.tsx`, which imports `{ DataTable, type DataTableColumn, type DataTableColumnFilter } from "./data-table.tsx"` and declares `const deploymentColumns: DataTableColumn<Deployment>[]`, when `make generate` runs, then the published code of the `LoadingDeployments` example contains `import { DataTable, type DataTableColumn } from "@jplimack/styles";`.
- AC3. Given an examples file whose shared declarations (top-level `const`, `type`, `interface` and `function` statements that are not examples) use a library component or another shared declaration, when `make generate` runs, then every example publishes each shared declaration it uses directly or through another published declaration, in source order, and imports every library name those declarations use. Concretely: `InvoicesWithSearchAndSelection` (whose `invoiceColumns` renders `Badge`) contains `import { Badge, DataTable, type DataTableColumn } from "@jplimack/styles";`, and `LoadingDeployments` (whose `deploymentColumns` is typed with `Deployment`, declared as `type Deployment = (typeof deployments)[number]`) contains both `type Deployment = ` and `const deployments = `. Today it publishes neither: `type Deployment` sits inside the unused `deployments` block.
- AC4. Given a shared declaration written between two examples (`const TICKETS` in `bar-chart.examples.tsx`, after `Stacked` and before `HorizontalRanked`), when `make generate` runs, then `HorizontalRanked`'s published code contains `const TICKETS = ` and `Stacked`'s does not contain `TICKETS`. Positive control: the `HorizontalRanked` assertion in the same test sees `TICKETS` when the generator publishes it. Today the reverse holds: the text after `Stacked` up to the next example is part of `Stacked`'s body.
- AC5. Given the `Makefile`, then the `ci:` prerequisites include `examples-check`, and `.github/workflows/ci.yml` lists `examples-check` in the `check` job's `matrix.target`.

## Cases not decided here
- A name imported both as a value and with `type` — printed once, as the value import (no `type` prefix); TypeScript accepts it.
- A top-level statement that declares no name (an expression statement, a destructuring `const`) — never published; no example file has one today.
- Example ids: `<slug>-<kebab-case example name>` for examples and `recipe-<slug>` for recipes; unique by construction (component slugs and example names are unique).

## Tests to write first
Write the AC1 tool first (Build notes 2) so its failing run is the reproduction.

- AC1 — run `make examples-check` with `tools/examples-check.ts` and the Makefile target in place and before the generator change — expect make to exit 2 and stderr to contain the line `data-table-invoices-with-search-and-selection:63: Cannot find name 'DataTableColumn'.` (today the snippet uses `DataTableColumn` without importing it; the pre-flight run printed 129 diagnostics and `examples-check: 537 snippets, 129 errors`); after the change, expect exit 0 and the last line `examples-check: <N> snippets, 0 errors`, where `<N>` equals the output of `jq '[.components[].examples[]] + .recipes | length' packages/styles/manifest.generated.json` (537 on a35c1f2). Record both runs in the report.
- AC2 — "keeps type-only library imports in published examples" — `packages/styles/src/manifest.test.tsx` (vitest project `styles`), code in Build notes 5 — `expect(publishedCode("data-table", "LoadingDeployments")).toContain('import { DataTable, type DataTableColumn } from "@jplimack/styles";')` — fails today because the published import is `import { DataTable } from "@jplimack/styles";`.
- AC3 — "publishes the shared declarations an example needs, with their imports" — same file — `toContain('import { Badge, DataTable, type DataTableColumn } from "@jplimack/styles";')` on `InvoicesWithSearchAndSelection`, and `toContain("type Deployment = ")` and `toContain("const deployments = ")` on `LoadingDeployments` — fails today because `Badge` is not imported and `deployments`/`Deployment` are not published.
- AC4 — "publishes a declaration that sits between examples with the example that uses it" — same file — `toContain("const TICKETS = ")` on `bar-chart` `HorizontalRanked` and `not.toContain("TICKETS")` on `Stacked` — fails today on both assertions.
- AC5 — "CI runs the examples check" — run `grep -E '^ci:.* examples-check( |$)' Makefile` and `grep -E 'target: \[.*[[ ]examples-check[],]' .github/workflows/ci.yml`; each must print one line — both print nothing before Build notes 6. Record both outputs in the report.

## Provides
- `make examples-check` target (Quality section; depends on `build`) running `tools/examples-check.ts`.
- Generator guarantee: a published snippet contains every shared declaration it uses, directly or transitively, wherever in the file it is declared, and imports every library name, value or type, that its body or those declarations use (AC2, AC3, AC4), proven for every snippet by AC1.

## Relies on
- T-0313 — `typecheckSnippets(snippets: readonly Snippet[], paths: PackagePaths, workDir: string): SnippetDiagnostic[]`, `export interface Snippet { id: string; code: string }` and `builtPackagePaths(root?: string): PackagePaths` in `tools/snippet-typecheck.ts`.
- T-0311 — examples no longer import internal icons (otherwise every icon example fails to compile).
- T-0303 — `Manifest.recipes: RecipeDoc[]` with `slug` and `code`, and recipes read through the same `readExampleFile(file, label, pathOf)` as examples, so this change applies to recipe code too.

## Contract
None for the package API. Published example code in the manifest gains imports and shared declarations it was missing, and loses declarations it never used. New make target `examples-check`, added to `ci` and the CI matrix.

## Measurement
- Benchmark: one `tsc` run over 537 snippets; pre-flight: 0.6 s wall for `tools/examples-check.ts` on the owner's machine (tsc 7). Budget 60 s on CI — provisional: no evidence yet.
- Eval gate: None.

## Telemetry
None: build tooling.

## Fixtures
The real manifest. Work directory `dist/examples-check/` (removed and recreated each run; `dist/` is git-ignored).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-29 against main after wave 3 (a35c1f2) on a scratch copy. The earlier fix (split the shared text before the first example by a regex) was applied and left 21 diagnostics in 10 snippets (`bar-chart-horizontal-ranked`, `command-palette-async-results`, `heatmap-cohort-retention`, `line-chart-revenue-versus-forecast`, `list-with-icons`, `tag-input-validated-emails` and four toast examples): all are declarations written between examples, which the old generator glues onto the previous example's body. That earlier draft would have told the builder to stop with AC1 unmet. The generator in Build notes 4, which walks the file's top-level statements with the TypeScript API already imported in `tools/manifest.ts`, was applied verbatim: `make examples-check` prints `examples-check: 537 snippets, 0 errors` and exits 0; `make generate` is idempotent; the four tests in Build notes 5 fail with the old generator and pass with the new one; `make test` passes (all suites); `tsc` is clean for every workspace and `tools`; Biome is clean on the new code as written. The gallery bundles the manifest, so its first-load JavaScript grows: with this task, T-0302 and T-0305 applied together it measured 899_682 bytes gzipped (893_764 on a35c1f2), inside T-0437's 910_000-byte budget. Exemplar: `tools/agent-verify-check.ts` (T-0320) for a make-target script over `typecheckSnippets`; `tools/manifest.ts` itself for the generator. Executor: sonnet.

## Build notes
1. Read `tools/manifest.ts` (`IMPORT_PATTERN`, `EXAMPLE_PATTERN`, `readExamples`, `readExampleFile`, `libraryImports`, the recipe loop that calls `readExampleFile` and checks `docs.length !== 1`), `tools/snippet-typecheck.ts`, `Makefile` (`ci:` line, the `##@ Quality` section), `.github/workflows/ci.yml` (`check` job `matrix.target`).
2. Write `tools/examples-check.ts` (Build notes 3) and the Makefile target (Build notes 6, first part) first, run `make generate` and then `make examples-check`, and save its output for AC1's failing run.
3. `tools/examples-check.ts`, exactly:
   ```ts
   /**
    * Typechecks every published example and recipe in the manifest against the built package,
    * as an app that pasted it would.
    */
   import { readFileSync, rmSync } from "node:fs";
   import { join } from "node:path";
   import type { Manifest } from "../packages/styles/src/internal/define.ts";
   import { ROOT } from "./lib.ts";
   import { builtPackagePaths, type Snippet, typecheckSnippets } from "./snippet-typecheck.ts";

   const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

   const manifest = JSON.parse(
     readFileSync(join(ROOT, "packages/styles/manifest.generated.json"), "utf8"),
   ) as Manifest;
   const snippets: Snippet[] = [
     ...manifest.components.flatMap((component) =>
       component.examples.map((example) => ({
         id: `${component.slug}-${kebab(example.name)}`,
         code: example.code,
       })),
     ),
     ...manifest.recipes.map((recipe) => ({ id: `recipe-${recipe.slug}`, code: recipe.code })),
   ];
   const workDir = join(ROOT, "dist/examples-check");
   rmSync(workDir, { recursive: true, force: true });
   const diagnostics = typecheckSnippets(snippets, builtPackagePaths(), workDir);
   for (const { id, line, message } of diagnostics) console.error(`${id}:${line}: ${message}`);
   console.log(`examples-check: ${snippets.length} snippets, ${diagnostics.length} errors`);
   if (diagnostics.length > 0) process.exit(1);
   ```
4. Generator change in `tools/manifest.ts`. Delete the line `const EXAMPLE_PATTERN = /^export function ([A-Z]\w*)\(\)/gm;` (nothing else uses it after this step). Replace everything from the comment `/** Splits a file into one self-contained snippet per exported function. */` through the end of `function libraryImports` (the line before `const metas = new Map<string, ComponentMeta>();`) with exactly this; `readExamples`, `IMPORT_PATTERN`, `titleFromName`, `entryExports`, `PACKAGE_NAME`, `fail` and `ts` (the existing `import ts from "typescript-api";`) are used as they are:
   ```ts
   /** A name imported from the library, and whether only its type is imported. */
   interface LibraryName {
     name: string;
     typeOnly: boolean;
   }

   /** A top-level `const`, `type`, `interface` or `function` that is not an example, with its leading comment. */
   interface SharedDeclaration {
     name: string;
     text: string;
   }

   function isExample(statement: ts.Statement): statement is ts.FunctionDeclaration {
     return (
       ts.isFunctionDeclaration(statement) &&
       statement.name !== undefined &&
       /^[A-Z]/.test(statement.name.text) &&
       statement.parameters.length === 0 &&
       (statement.modifiers ?? []).some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
     );
   }

   function declaredName(statement: ts.Statement): string | undefined {
     if (
       ts.isFunctionDeclaration(statement) ||
       ts.isTypeAliasDeclaration(statement) ||
       ts.isInterfaceDeclaration(statement)
     )
       return statement.name?.text;
     if (ts.isVariableStatement(statement)) {
       const [declaration] = statement.declarationList.declarations;
       return declaration && ts.isIdentifier(declaration.name) ? declaration.name.text : undefined;
     }
     return undefined;
   }

   const mentions = (identifier: string, text: string) => new RegExp(`\\b${identifier}\\b`).test(text);

   /** Splits a file into one self-contained snippet per exported function. */
   function readExampleFile(file: string, label: string, pathOf: Map<string, string>): ExampleDoc[] {
     const source = readFileSync(file, "utf8");

     const libraryNames: LibraryName[] = [];
     const externalImports: Array<{ names: string[]; from: string }> = [];
     for (const match of source.matchAll(IMPORT_PATTERN)) {
       const entries = (match[2] ?? "")
         .split(",")
         .map((entry) => entry.trim())
         .filter(Boolean);
       const from = match[3] ?? "";
       if (from.startsWith("."))
         libraryNames.push(
           ...entries.map((entry) => ({
             name: entry.replace(/^type\s+/, ""),
             typeOnly: match[1] !== undefined || entry.startsWith("type "),
           })),
         );
       else externalImports.push({ names: entries, from });
     }

     for (const { name } of libraryNames) {
       const from = pathOf.get(name) ?? PACKAGE_NAME;
       if (!entryExports.get(from)?.has(name))
         fail(`${label} imports ${name}, which ${from} does not export`);
     }

     const sourceFile = ts.createSourceFile(
       file,
       source,
       ts.ScriptTarget.ES2023,
       true,
       ts.ScriptKind.TSX,
     );
     const examples: Array<{ name: string; body: string }> = [];
     const shared: SharedDeclaration[] = [];
     for (const statement of sourceFile.statements) {
       if (isExample(statement)) {
         examples.push({ name: statement.name?.text ?? "", body: statement.getText(sourceFile) });
         continue;
       }
       const name = declaredName(statement);
       if (name) shared.push({ name, text: statement.getFullText(sourceFile).trim() });
     }
     if (examples.length === 0) fail(`${label} must export at least one \`export function Name()\``);

     return examples.map(({ name, body }) => {
       const chosen = new Set<SharedDeclaration>();
       let added = true;
       while (added) {
         added = false;
         const reach = [body, ...[...chosen].map((declaration) => declaration.text)].join("\n");
         for (const declaration of shared) {
           if (!chosen.has(declaration) && mentions(declaration.name, reach)) {
             chosen.add(declaration);
             added = true;
           }
         }
       }
       const sharedUsed = shared.filter((declaration) => chosen.has(declaration)).map((d) => d.text);
       const published = [...sharedUsed, body].join("\n");
       const uses = (identifier: string) => mentions(identifier, published);
       const imports = [
         ...externalImports
           .map(({ names, from }) => ({ names: names.filter(uses), from }))
           .filter(({ names }) => names.length > 0)
           .map(({ names, from }) => `import { ${names.join(", ")} } from "${from}";`),
         ...libraryImports(
           libraryNames.filter(({ name: libraryName }) => uses(libraryName)),
           pathOf,
         ),
       ];
       const code = [imports.join("\n"), ...sharedUsed, body].filter(Boolean).join("\n\n");
       return { name, title: titleFromName(name), code: `${code}\n` };
     });
   }

   /** One import line per entry point, so a chart example imports Card and LineChart from different paths. */
   function libraryImports(names: readonly LibraryName[], pathOf: Map<string, string>): string[] {
     const valueNames = new Set(names.filter((entry) => !entry.typeOnly).map((entry) => entry.name));
     const grouped = new Map<string, string[]>();
     for (const name of [...new Set(names.map((entry) => entry.name))].sort()) {
       const from = pathOf.get(name) ?? PACKAGE_NAME;
       const printed = valueNames.has(name) ? name : `type ${name}`;
       grouped.set(from, [...(grouped.get(from) ?? []), printed]);
     }
     return [...grouped]
       .sort(([a], [b]) => a.localeCompare(b))
       .map(([from, list]) => `import { ${list.join(", ")} } from "${from}";`);
   }
   ```
   The recipe loop is unchanged: a recipe file with two examples still fails with `… must export exactly one \`export function Name()\`, found 2`.
5. Append to the end of `packages/styles/src/manifest.test.tsx` (outside every `describe`; `manifest` and `it`/`expect` are already imported), before the generator change so the AC2–AC4 tests fail first:
   ```tsx

   function publishedCode(slug: string, example: string): string {
     const code = manifest.components
       .find((candidate) => candidate.slug === slug)
       ?.examples.find((candidate) => candidate.name === example)?.code;
     if (code === undefined) throw new Error(`no ${slug} example ${example}`);
     return code;
   }

   it("keeps type-only library imports in published examples", () => {
     expect(publishedCode("data-table", "LoadingDeployments")).toContain(
       'import { DataTable, type DataTableColumn } from "@jplimack/styles";',
     );
   });

   it("publishes the shared declarations an example needs, with their imports", () => {
     expect(publishedCode("data-table", "InvoicesWithSearchAndSelection")).toContain(
       'import { Badge, DataTable, type DataTableColumn } from "@jplimack/styles";',
     );
     const loading = publishedCode("data-table", "LoadingDeployments");
     expect(loading).toContain("type Deployment = ");
     expect(loading).toContain("const deployments = ");
   });

   it("publishes a declaration that sits between examples with the example that uses it", () => {
     expect(publishedCode("bar-chart", "HorizontalRanked")).toContain("const TICKETS = ");
     expect(publishedCode("bar-chart", "Stacked")).not.toContain("TICKETS");
   });
   ```
   `make test` runs `make generate` first, so these run against the regenerated manifest.
6. Makefile: in the `##@ Quality` section, directly before the line `.PHONY: fmt`, insert (the recipe line starts with a tab, and a blank line follows):
   ```make
   .PHONY: examples-check
   examples-check: build ## Typecheck every published example and recipe against the built package.
   	$(NODE) tools/examples-check.ts
   ```
   Then add ` examples-check` to the `ci:` prerequisites as the last name, directly before ` ## Run everything CI runs.`; leave every other name on that line as it is (other tasks add and rename names there in no fixed order). In `.github/workflows/ci.yml`, add `, examples-check` to the `check` job's `matrix.target` list as the last entry, directly before its closing `]`; leave every other entry as it is.
7. Run `make generate`, then `make examples-check`; it must print `examples-check: <N> snippets, 0 errors`, with `<N>` the `jq` count from Tests to write first, and exit 0. Do not edit example files.
8. Gates, in order: `make generate`, `make fmt` (unsandboxed), `make typecheck`, `make test`, `make examples-check`, `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run. `make generate-check` compares against the git index, so the builder does not run it; the lead runs it after staging the change.

## Evidence
- Built by a Sonnet builder from this specification, commit b6dbf17, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-react18`: 2414 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make mcp-inspect`: 12 tools over stdio and http. `make examples-check`: 537 snippets, 0 errors. `make gallery-budget`: within budget. `make test-e2e`: 5 passed. `make test-consumers`: 3 built.
- Browser checks were not run: the owner asked to stop browser testing.
