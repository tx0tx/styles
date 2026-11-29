---
id: T-0313
title: Typecheck TSX snippets the way a consumer app compiles them
kind: library
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0033
implements: []
depends_on: [T-0006]
awaits: []
lanes: []
touches: [tools/snippet-typecheck.ts, tools/snippet-typecheck.test.ts]
reuses: [T-0006]
profile: ""
relates_to: [T-0314, T-0320]
derived_from: "T-0033 draft — 'builds' must be checked mechanically; shared by the agent check and the published-examples check"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A tool can learn whether pasted TSX compiles against `@jplimack/styles`, with each error tied to the snippet that caused it.

## Out of scope
- Checking that a snippet renders or passes axe — that is the generated suites' job.
- Which snippets are checked: published examples and recipes (T-0314), agent output (T-0320).
- Bundling or running a Next.js build — `make test-consumers` already proves the package builds in real apps; this checks the snippet's types and imports.

## Acceptance criteria
- AC1. Given two snippets, `ok` (`import { Button } from "@jplimack/styles"; export function A() { return <Button variant="outline">Go</Button>; }`) and `bad` (the same with `variant="primary"`), when `typecheckSnippets` runs with `sourcePackagePaths()`, then it returns exactly one diagnostic, whose `id` is `bad` and whose `message` contains `"primary"`. Positive control: the `ok` snippet alone returns `[]`.
- AC2. Given a snippet `missing` (`import { NotAThing } from "@jplimack/styles"; export const value = NotAThing;`), when `typecheckSnippets` runs with `sourcePackagePaths()`, then at least one returned diagnostic has `id` `missing` and a `message` containing `NotAThing`.
- AC3. Given an empty snippet list, then it returns `[]` and does not create `workDir` (so `tsc` has no project to run); given two snippets with the same `id`, or an `id` that does not match `/^[a-z0-9-]+$/`, then it throws and `workDir` is not created. Positive control: AC1's call with the same function creates `workDir` and writes `ok.tsx`, `bad.tsx` and `tsconfig.json` into it.
- AC4. Given `builtPackagePaths()` when `packages/styles/dist/index.d.ts` does not exist, then it throws `Error("packages/styles/dist is missing: run make build")`.

## Cases not decided here
- A `tsc` crash with no parseable diagnostic lines — `typecheckSnippets` throws with tsc's output (Build notes step 4); not separately tested.
- A snippet importing `lucide-react` before lucide-react is installed — the `paths` entry points at a missing directory and tsc reports the import; no test here imports lucide-react, and every caller that checks lucide snippets (T-0314, T-0320's pages) runs after the icon tasks.
- Diagnostics in files other than snippets (for example a declaration file) — reported with `id: "(other)"`; not expected with `skipLibCheck: true`.

## Tests to write first
All four live in the new `tools/snippet-typecheck.test.ts` (vitest project `tools`, see Build notes 5); each fails first because `./snippet-typecheck.ts` does not exist (import error). Write AC3 first: it needs no `tsc` run. Each test makes `tmp` per Fixtures and passes `workDir = join(tmp, "work")`.

- AC1 — "reports a bad prop value against the snippet that has it" — `const result = typecheckSnippets([ok, bad], sourcePackagePaths(), workDir);` then `expect(result).toHaveLength(1)`, `expect(result[0]?.id).toBe("bad")`, `expect(result[0]?.message).toContain('"primary"')`, and `expect(readdirSync(workDir).sort()).toEqual(["bad.tsx", "ok.tsx", "tsconfig.json"])` (AC3's positive control); then, with a second work directory `join(tmp, "ok-only")`, `expect(typecheckSnippets([ok], sourcePackagePaths(), join(tmp, "ok-only"))).toEqual([])`.
- AC2 — "reports an import the package does not export" — `const result = typecheckSnippets([missing], sourcePackagePaths(), workDir);` then `expect(result.some((d) => d.id === "missing" && d.message.includes("NotAThing"))).toBe(true)`.
- AC3 — "skips tsc for no snippets and rejects duplicate or unsafe ids" — `expect(typecheckSnippets([], sourcePackagePaths(), workDir)).toEqual([])` and `expect(existsSync(workDir)).toBe(false)`; then `expect(() => typecheckSnippets([{ id: "a", code: "" }, { id: "a", code: "" }], sourcePackagePaths(), workDir)).toThrow()` and `expect(() => typecheckSnippets([{ id: "../x", code: "" }], sourcePackagePaths(), workDir)).toThrow()`, each followed by `expect(existsSync(workDir)).toBe(false)`.
- AC4 — "asks for a build when the built declarations are missing" — `expect(() => builtPackagePaths(join(tmp, "no-such-root"))).toThrow("packages/styles/dist is missing: run make build")`.

## Provides
- `tools/snippet-typecheck.ts`:
  - `export interface Snippet { id: string; code: string }`
  - `export interface SnippetDiagnostic { id: string; line: number; message: string }`
  - `export type PackagePaths = Record<string, string[]>` (a tsconfig `paths` map)
  - `export function sourcePackagePaths(): PackagePaths` — maps `@jplimack/styles`, `@jplimack/styles/charts`, `@jplimack/styles/charts/financial` and `lucide-react` to library source (`packages/styles/src/index.ts`, `src/charts/index.generated.ts`, `src/charts/financial/index.generated.ts`, `packages/styles/node_modules/lucide-react`).
  - `export function builtPackagePaths(root?: string): PackagePaths` — the same names mapped to `packages/styles/dist/index.d.ts`, `dist/charts/index.generated.d.ts`, `dist/charts/financial/index.generated.d.ts` and the lucide directory; `root` defaults to `ROOT` (AC4).
  - `export function typecheckSnippets(snippets: readonly Snippet[], paths: PackagePaths, workDir: string): SnippetDiagnostic[]`
- After this task, `vitest.config.ts` has one project `{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }` (top level only, so T-0420's `tools/e2e/*.e2e.test.ts` stays out of `make test`), so `make test` runs `tools/*.test.ts` (AC1: `make test FILTER=snippet` runs `snippet-typecheck.test.ts`). T-0006 owns that project and this task depends on it (Build notes 5). T-0321 relies on it through this task.

## Relies on
- T-0006 — the vitest project named `tools` that runs `tools/*.test.ts`.
- Existing: `ROOT` from `tools/lib.ts`; `tsconfig.base.json`; `node_modules/.bin/tsc` (TypeScript 7.0.2, root devDependency); `react` 19.3.1 and `@types/react` 19.3.3 at the root (for `react/jsx-runtime`).

## Callers
- T-0314 — typechecks every published example and recipe with `builtPackagePaths()`; needs one diagnostic list keyed by snippet id.
- T-0320 — typechecks one agent-written page with `builtPackagePaths()`; needs the diagnostics to print.

## Contract
None: build tooling, not shipped.

## Measurement
- Benchmark: one `tsc -p` run per call, whatever the snippet count; expected a few seconds for ~400 snippets — provisional: no evidence yet. The `tools` tests run tsc three times (AC1 twice, AC2 once); keep snippets per test minimal.
- Eval gate: None.

## Telemetry
None: build tooling.

## Fixtures
Inline snippet strings in the test. Work directories are created with `mkdtempSync(join(ROOT, "node_modules/.cache/snippets-"))` (after `mkdirSync(..., { recursive: true })`) so module resolution walks up to the root `node_modules`; remove them in `afterEach` with `rmSync(dir, { recursive: true, force: true })`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. This is the first tool library of its shape and becomes the exemplar for later `tools/*.ts` libraries with a test file. Read `tools/lib.ts`, `tools/fixture-check.ts` (how tools call child processes), `tsconfig.base.json`, `vitest.config.ts`.
2. `typecheckSnippets`: validate ids (AC3) first; return `[]` for none, before creating `workDir`. Otherwise `mkdirSync(workDir, { recursive: true })`. Write each snippet to `join(workDir, \`${id}.tsx\`)` and `join(workDir, "tsconfig.json")` with `{ "extends": "<ROOT>/tsconfig.base.json", "compilerOptions": { "noEmit": true, "declaration": false, "types": [], "paths": <paths> }, "include": ["*.tsx"] }` (absolute paths; TypeScript 7 has no `baseUrl`).
3. Run `execFileSync(join(ROOT, "node_modules/.bin/tsc"), ["-p", tsconfigPath, "--pretty", "false"], { encoding: "utf8", cwd: workDir })` inside `try`. Exit 0 → return `[]`. In `catch (error)`, read the output as `const stdout = (error as { stdout?: string }).stdout ?? "";` (the error is `unknown` under strict TS).
4. Parse lines with `/^(.+?)\((\d+),\d+\): error TS\d+: (.*)$/`; `id` = `basename(file, ".tsx")` when `dirname(resolve(workDir, file)) === resolve(workDir)` (tsc prints paths relative to its `cwd`), else `"(other)"`. Continuation lines (starting with whitespace) are appended to the previous message. If the exit was non-zero and nothing parsed, throw `new Error(\`tsc failed: ${stdout}\`)`.
5. `vitest.config.ts`: do not edit it. T-0006 (a dependency of this task) adds the `tools` project `{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }`; confirm it is present with `grep -n 'name: "tools"' vitest.config.ts`, and stop and report if it is not.
6. Gates: `make typecheck` (tools are typechecked by `tools/tsconfig.json`), `make test FILTER=snippet`, `make test`, `make lint` (unsandboxed).
