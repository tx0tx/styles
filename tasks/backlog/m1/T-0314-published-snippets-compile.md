---
id: T-0314
title: Every published example and recipe compiles in a consumer app
kind: bug
state: draft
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
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
An agent can paste any example or recipe the MCP server returns into an app and it compiles, because `make examples-check` typechecks every published snippet against the built package in CI.

## Out of scope
- Names the entry point does not export — fixed and guarded by T-0311.
- Rendering and axe — the generated suites (`manifest.test.tsx`, `recipes.test.tsx`).
- Gallery docs examples under `apps/gallery/src/docs/examples/` — written with real imports and typechecked by `make typecheck` already.

## Acceptance criteria
- AC1. Given the built package, when `make examples-check` runs, then it typechecks one snippet per `components[].examples[]` and per `recipes[]` in `manifest.generated.json` with `builtPackagePaths()`, prints `examples-check: N snippets, 0 errors`, and exits 0. Positive control: before the generator fix in Build notes step 3, the same command exits 2 (the script exits 1; make prints `Error 1` and exits 2) and prints a diagnostic for snippet `data-table-invoices-with-search-and-selection` naming `DataTableColumn`.
- AC2. Given `data-table.examples.tsx`, which imports `{ DataTable, type DataTableColumn, type DataTableColumnFilter } from "./data-table.tsx"` and declares `const deploymentColumns: DataTableColumn<Deployment>[]`, when `bin/node-v26.13.1-*/bin/node tools/manifest.ts` runs, then the published code of the `LoadingDeployments` example contains `import { DataTable, type DataTableColumn } from "@jplimack/styles";`.
- AC3. Given an examples file whose shared declarations (the `const`, `type`, `interface` and `function` declarations between the imports and the first example) use a library component or another shared declaration, when `bin/node-v26.13.1-*/bin/node tools/manifest.ts` runs, then every example publishes each shared declaration it uses directly or through another published declaration, in source order, and imports every library name those declarations use. Concretely: `InvoicesWithSearchAndSelection` (whose `invoiceColumns` renders `Badge`) contains `import { Badge, DataTable, type DataTableColumn } from "@jplimack/styles";`, and `LoadingDeployments` (whose `deploymentColumns` is typed with `Deployment`, declared as `type Deployment = (typeof deployments)[number]`) contains both `type Deployment = ` and `const deployments = `. Today it publishes neither: `type Deployment` sits inside the unused `deployments` block.
- AC4. Given the `Makefile`, then the `ci:` prerequisites include `examples-check`, and `.github/workflows/ci.yml` lists `examples-check` in the `check` job's `matrix.target`.

## Cases not decided here
- A type-only name used both as a value and a type — keeps the value import (no `type` prefix); TypeScript accepts it.
- Example ids: `<slug>-<kebab-case example name>` for examples and `recipe-<slug>` for recipes; unique by construction (component slugs and example names are unique).

## Tests to write first
Write the AC1 tool first (Build notes 2) so its failing run is the reproduction.

- AC1 — run `make examples-check` with `tools/examples-check.ts` in place and before the generator fix (Build notes 3) — expect make to exit 2 (`tools/examples-check.ts` exits 1; make prints `Error 1`) and a line starting `data-table-invoices-with-search-and-selection:` whose message contains `DataTableColumn` (today the snippet uses `DataTableColumn` without importing it); after the fix, expect exit 0 and the last line `examples-check: <N> snippets, 0 errors`, where `<N>` equals `jq '[.components[].examples[]] + .recipes | length' packages/styles/manifest.generated.json`.
- AC2 — "keeps type-only library imports in published examples" — add to `packages/styles/src/manifest.test.tsx` (vitest project `styles`), outside the per-component `describe.each`: find `manifest.components.find((c) => c.slug === "data-table")?.examples.find((e) => e.name === "LoadingDeployments")?.code` and `expect(code).toContain('import { DataTable, type DataTableColumn } from "@jplimack/styles";')` — fails today because the published import is `import { DataTable } from "@jplimack/styles";`.
- AC3 — "publishes the shared declarations an example needs, with their imports" — same file, one `it`: for `InvoicesWithSearchAndSelection`, `expect(code).toContain('import { Badge, DataTable, type DataTableColumn } from "@jplimack/styles";')`; for `LoadingDeployments`, `expect(code).toContain("type Deployment = ")` and `expect(code).toContain("const deployments = ")` — fails today because `Badge` is not imported and `deployments`/`Deployment` are not published.
- AC4 — "CI runs the examples check" — run `grep -E '^ci:.* examples-check( |$)' Makefile` and `grep -E 'target: \[.*[[ ]examples-check[],]' .github/workflows/ci.yml`; each must print one line — both print nothing before Build notes 5. Record both outputs in the report.

## Provides
- `make examples-check` target (Quality section; depends on `build`) running `tools/examples-check.ts`.
- Generator guarantee: a published snippet contains every shared declaration it uses, directly or transitively, and imports every library name, value or type, that its body or those declarations use (AC2, AC3), proven for every snippet by AC1.

## Relies on
- T-0313 — `typecheckSnippets(snippets: readonly Snippet[], paths: PackagePaths, workDir: string): SnippetDiagnostic[]` and `builtPackagePaths(root?: string): PackagePaths`.
- T-0311 — examples no longer import internal icons (otherwise every icon example fails to compile).
- T-0303 — `Manifest.recipes: RecipeDoc[]` with `slug` and `code`.

## Contract
None for the package API. Published example code in the manifest gains imports it was missing. New make target `examples-check`, added to `ci` and the CI matrix.

## Measurement
- Benchmark: one `tsc` run over ~400 snippets; budget 60 s on CI — provisional: no evidence yet.
- Eval gate: None.

## Telemetry
None: build tooling.

## Fixtures
The real manifest. Work directory `dist/examples-check/` (removed and recreated each run; `dist/` is git-ignored).

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `tools/manifest.ts` `readExampleFile(file, label, pathOf)` (T-0303 renamed `readExamples` to it; `readExamples` is a one-line wrapper) and `libraryImports`, T-0313's `tools/snippet-typecheck.ts`, `Makefile` (`ci`, `mcp-inspect` as a pattern), `.github/workflows/ci.yml`.
2. Write `tools/examples-check.ts` (step 4) and the Makefile target (step 5) first, then run `make examples-check` before touching the generator to capture AC1's failing output.
3. Generator fix in `readExampleFile`:
   - Keep `type ` on names: when splitting an import's names, record `{ name, typeOnly }`, where `name` has any leading `type ` removed and `typeOnly` is true for a `type X` entry or for every name of an `import type { … }` line (`match[1]` of `IMPORT_PATTERN`). Match usage on the bare `name`. The T-0311 export guard checks the bare `name`.
   - Split `shared` into declaration blocks with `shared.split(/\n(?=(?:const|type|interface|function) )/)`; a block's declared name is `/^(?:const|type|interface|function) (\w+)/.exec(block)?.[1]`, and a block without one is kept with no name and never published.
   - `sharedUsed` is transitive: start with the blocks whose name occurs (as `\b<name>\b`) in `body`; repeat, adding any block whose name occurs in `body` or in an already chosen block, until nothing is added; then keep the chosen blocks in source order.
   - The text a snippet publishes is `published = [...sharedUsed, body].join("\n")`. Decide which library names and which external names a snippet uses by testing `\b<name>\b` against `published` (external imports currently test `shared` + `body`; change them too, so an unused shared block no longer pulls imports in).
   - `libraryImports` receives `{ name, typeOnly }` entries, sorts by `name`, and prints `type X` for type-only names: `import { Badge, DataTable, type DataTableColumn } from "@jplimack/styles";`. A name imported both ways keeps the value form (see Cases not decided here).
4. `tools/examples-check.ts`: read `packages/styles/manifest.generated.json`, build the snippet list (ids per "Cases not decided here", kebab-case via `name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()`), set `const workDir = join(ROOT, "dist/examples-check")`, call `rmSync(workDir, { recursive: true, force: true })`, then `typecheckSnippets(snippets, builtPackagePaths(), workDir)` (it creates the directory), print each diagnostic as `<id>:<line>: <message>`, then the summary line; `process.exit(1)` when any.
5. Makefile, in the `##@ Quality` section after `backlog-plan`:
   ```make
   .PHONY: examples-check
   examples-check: build ## Typecheck every published example and recipe against the built package.
   	$(NODE) tools/examples-check.ts
   ```
   (the recipe line starts with a tab). Then add ` examples-check` to the `ci:` prerequisites as the last name, directly before ` ## Run everything CI runs.`; leave every other name on that line as it is (other tasks add and rename names there in no fixed order); and add `, examples-check` to the `check` job's `matrix.target` list in `.github/workflows/ci.yml` as the last entry, directly before its closing `]`; leave every other entry as it is.
6. Run `make generate` then `make examples-check`. If any diagnostic remains, stop: do not edit example files or add generator rules beyond step 3; report each remaining `<id>:<line>: <message>` line, and AC1 as not met.
7. Gates: `make generate`, `make generate-check` (after staging), `make typecheck`, `make test`, `make examples-check`, `make lint` (unsandboxed).
