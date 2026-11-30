---
id: T-0006
title: Fail pack-check when a JavaScript entry outgrows its gzip budget
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-001
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [tools/entry-size.ts, tools/entry-size.test.ts, tools/pack-check.ts, vitest.config.ts, AGENTS.md]
reuses: []
profile: ""
relates_to: [T-0212]
derived_from: "interview 2026-11-29: budgets; AGENTS.md Constraints: per-entry JS budgets are provisional until measured"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: []
---

## Outcome
`make pack-check` fails when the main, charts or charts/financial JavaScript entry grows past its gzip budget.

## Out of scope
- Budgets for the small entries (`./tokens`, `./brand`, `./create-theme`, `./themes`,
  `./tailwind`): not asked for; add later if one grows.
- Measuring what a consumer's bundler emits after tree-shaking: the package ships unbundled `tsc`
  output, so the budget is on what we publish (see Measurement).
- Checking that the main entry imports no optional peer: already enforced by `make test-consumers`
  (ADR-0003 C2).
- Stylesheet budgets: they exist already; their headroom is T-0210, T-0211 and T-0212.

## Acceptance criteria
- AC1. Given an entry file that imports `./a.js` and `react`, where `a.js` imports `./b.js` and
  `b.js` imports `./a.js` again (a cycle), when `entryGraph(entry)` runs, then `files` is exactly
  the three paths `resolve(dir, "a.js")`, `resolve(dir, "b.js")`, `resolve(dir, "entry.js")` in that
  (ascending) order, each once, `external` is `["react"]`, and `gzipBytes` equals
  `gzipSync(Buffer.concat(files.map((f) => readFileSync(f)))).length`.
- AC2. Given an entry that uses `export * from "./c.js"`, `export { x } from "./d.js"` and a string
  literal containing the text `from "./not-imported.js"`, when `entryGraph` runs, then `c.js` and
  `d.js` are in `files` and `not-imported.js` is not. Positive control: the same fixture with a real
  `import "./not-imported.js";` line lists it.
- AC3. Given a relative import whose target file does not exist, when `entryGraph` runs, then it
  throws an `Error` whose message contains the importing file and the missing specifier.
- AC4. Given a freshly packed build, when `make pack-check` runs, then it prints exactly one line
  `ok   <file>: <bytes> / <budget> bytes gzipped (<n> files)` for each of the three `<file>` values
  `packages/styles/dist/index.js`, `packages/styles/dist/charts/index.generated.js` and
  `packages/styles/dist/charts/financial/index.generated.js`, and exits 0.
- AC5. Given the main entry's budget temporarily set to 1,000 bytes, when `make pack-check` runs, then
  it exits non-zero with `error: packages/styles/dist/index.js is <bytes> bytes gzipped, over its 1000 byte budget`.
  Positive control: AC4 with the real budget exits 0.

## Cases not decided here
None: an empty graph cannot occur (the entry file itself is always in `files`, AC1); cycles and
repeats are AC1; re-exports and false matches are AC2; a missing target is AC3; dynamic `import()`
does not occur in the dist today (checked 2026-11-29) and `ts.preProcessFile` with
`detectJavaScriptImports: true` would include it, which is the right answer.

## Tests to write first
Write AC1 first. The unit tests for AC1, AC2 and AC3 live in `tools/entry-size.test.ts` (vitest project `tools`, see Provides),
run with `make test FILTER=entry-size`; fixture files are written with `writeFileSync` into the temp
directory described under Fixtures.
- AC1 — `follows relative imports once each through a cycle and leaves packages out` — fixtures
  `entry.js` = `import { a } from "./a.js";\nimport { useState } from "react";\nexport { a, useState };\n`,
  `a.js` = `import "./b.js";\nexport const a = 1;\n`, `b.js` = `import "./a.js";\n`. Asserts
  `expect(graph.files).toEqual([resolve(dir, "a.js"), resolve(dir, "b.js"), resolve(dir, "entry.js")])`,
  `expect(graph.external).toEqual(["react"])` and
  `expect(graph.gzipBytes).toBe(gzipSync(Buffer.concat(graph.files.map((f) => readFileSync(f)))).length)`.
  Fails before because `tools/entry-size.ts` does not exist (import error).
- AC2 — `counts re-exports and ignores import-like text in strings` — fixtures `entry.js` =
  `export * from "./c.js";\nexport { x } from "./d.js";\nexport const note = 'from "./not-imported.js"';\n`,
  `c.js` = `export const c = 1;\n`, `d.js` = `export const x = 1;\n`, `not-imported.js` =
  `export {};\n`. Asserts `graph.files` equals `[resolve(dir, "c.js"), resolve(dir, "d.js"), resolve(dir, "entry.js")]`.
  Positive control in the same test: append `import "./not-imported.js";\n` to `entry.js`, call
  `entryGraph` again, and assert `files` contains `resolve(dir, "not-imported.js")`. Fails before
  because `entryGraph` does not exist.
- AC3 — `names the importer and the specifier when a relative import is missing` — fixtures
  `entry.js` = `import "./b.js";\n`, `b.js` = `import "./gone.js";\n`. Asserts
  `expect(() => entryGraph(join(dir, "entry.js"))).toThrow(/b\.js imports \.\/gone\.js, which does not exist/)`.
  Fails before because `entryGraph` does not exist.
- AC4 — `make pack-check` run, output recorded in the report (no unit test: `tools/pack-check.ts` is a
  script with top-level effects). Passes when the output contains the three `ok   <file>: <bytes> / <budget> bytes gzipped (<n> files)`
  lines named in AC4 and the exit status is 0. Fails before because no line ending `files)` is printed.
- AC5 — `make pack-check` run with `"packages/styles/dist/index.js": 1_000` temporarily in
  `JS_ENTRY_BUDGETS`, output recorded, then the real budget restored. Passes when the exit status is
  non-zero and stderr contains `error: packages/styles/dist/index.js is ` followed by a number and
  ` bytes gzipped, over its 1000 byte budget`. Fails before because no JS entry is budgeted, so the
  run exits 0.

## Provides
- `tools/entry-size.ts`: `export interface EntryGraph { files: string[]; external: string[]; gzipBytes: number }`
  and `export function entryGraph(entryFile: string): EntryGraph` — `files` absolute, sorted, unique,
  including `entryFile`; `external` sorted unique bare specifiers; `gzipBytes` is the gzip (default
  level) of the files concatenated in `files` order (AC1).
- `tools/pack-check.ts`: `const JS_ENTRY_BUDGETS: Record<string, number>` with keys
  `packages/styles/dist/index.js`, `packages/styles/dist/charts/index.generated.js`,
  `packages/styles/dist/charts/financial/index.generated.js`.
- The vitest project named `tools` (`{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }`), for every `tools/*.test.ts`
  (top level only, so T-0420's `tools/e2e/*.e2e.test.ts` stay out of `make test`). T-0006 is its
  only owner; T-0313, T-0350 and T-0421 depend on T-0006 and rely on it without editing it.

## Relies on
None: no other task. Uses `typescript-api` (already a root devDependency, `npm:typescript@6.0.3`, used
by `tools/manifest.ts`) for `ts.preProcessFile(text, true, true).importedFiles`.

## Contract
None: build tooling only; nothing published changes.

## Measurement
- Benchmark: none (a check, not a hot path).
- Budgets, measured on 2026-11-29 from `packages/styles/dist` with exactly this method: main
  94,166 bytes (287 files), charts 10,310 (29 files), charts/financial 5,931 (8 files). Budget rule:
  measured × 1.2, rounded up to the next 500 bytes, matching the 20% headroom asked of the bundled
  stylesheet (see `relates_to`): `budget = Math.ceil((measured * 1.2) / 500) * 500`. The 2026-11-29 figures give
  `113_000`, `12_500`, `7_500`. The builder does not copy these: it computes each budget with the
  formula from the bytes its own first `make pack-check` run prints (Build notes 4), so a dist that
  has grown since 2026-11-29 still gets 20% headroom, and records the measured figures in the report.
- Eval gate: None: not a retrieval or ranking change.

## Telemetry
None: a UI library emits none, and this is build tooling.

## Fixtures
Created inside the tests in `fs.mkdtempSync(join(os.tmpdir(), "entry-size-"))` and removed in
`afterEach` with `rmSync(dir, { recursive: true, force: true })`. No checked-in fixture.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `tools/pack-check.ts` (the `SIZE_BUDGETS` loop is the pattern to copy), `tools/lib.ts`
   (`ROOT`), `tools/manifest.ts` (how `typescript-api` is imported: `import ts from "typescript-api";`)
   and `vitest.config.ts`.
2. Append one project to `projects` in `vitest.config.ts`, after the `mcp` project:
   `{ test: { name: "tools", environment: "node", include: ["tools/*.test.ts"] } }`. This task is its only
   owner; T-0313, T-0350 and T-0421 depend on this task and reuse it. Write
   `tools/entry-size.test.ts` with the three tests above; run `make test FILTER=entry-size` and see
   them fail.
3. Write `tools/entry-size.ts`: iterative depth-first walk from `resolve(entryFile)`; for each file
   `ts.preProcessFile(source, true, true).importedFiles` (each item's `fileName` is the specifier);
   keep a `Set<string>` of visited paths so a cycle is read once; a specifier starting with `.` resolves with
   `resolve(dirname(file), specifier)` and must exist (`statSync(path, { throwIfNoEntry: false })`,
   throw `new Error(\`${file} imports ${specifier}, which does not exist\`)` when undefined); anything
   else goes to `external`. One-line JSDoc on the function explaining why the concatenated gzip is
   used (it is what a reader of the published files downloads, and per-file gzip would overcount
   shared dictionary).
4. In `tools/pack-check.ts`, add `JS_ENTRY_BUDGETS` beside `SIZE_BUDGETS` with the comment
   `/** Gzipped bytes of each entry's published module graph, dependencies excluded. Raise deliberately, with the reason in the commit. */`,
   holding the three keys from Provides with placeholder values `113_000`, `12_500`, `7_500`. After the
   stylesheet loop, loop over it the same way: `const { files, gzipBytes } = entryGraph(join(ROOT, file));`,
   print
   `` `${status.padEnd(4)} ${file}: ${gzipBytes} / ${budget} bytes gzipped (${files.length} files)` ``
   and push `` `${file} is ${gzipBytes} bytes gzipped, over its ${budget} byte budget` `` when over.
   Import with `import { entryGraph } from "./entry-size.ts";`. Run `make pack-check` once, compute each
   budget with the formula in Measurement from the printed bytes, and set those values. In the header
   comment, change the bullet `stylesheets stay within their size budgets` to
   `stylesheets and JavaScript entries stay within their size budgets`.
5. AGENTS.md, Constraints: replace "per-entry JS budgets are provisional until measured (see the
   backlog)" with "JS entries (published module graph): main <M> kB, `/charts` <C> kB,
   `/charts/financial` <F> kB", where `<M>`, `<C>` and `<F>` are the main, charts and
   charts/financial values you set in `JS_ENTRY_BUDGETS` in Build notes 4, divided by 1000 and written
   with one decimal only when not whole (113_500 → 113.5, 12_500 → 12.5, 7_000 → 7). Do not copy the
   2026-11-29 figures: on 2026-11-29 a later dist already measured main 94,233 bytes, which the formula
   turns into 113_500, not 113_000.
6. Gates: `make typecheck`, `make test`, `make pack-check` (AC4 output), the AC5 edit-run-revert,
   then `make lint` (needs an unsandboxed run, see `tasks/lessons.md`).
7. Pitfalls: `make test FILTER=` matches file names, so `FILTER=entry-size` runs only this file.
   Relative imports in `tools/` carry the `.ts` extension. No `os.IsNotExist`-style check-then-open:
   `statSync` with `throwIfNoEntry: false` then read is acceptable here because dist does not change
   during the run; say so in a comment. With the owner's go-ahead, commit as
   `chore: budget the JavaScript entries in pack-check`; without it, leave the changes uncommitted and
   say so in the report.

## Evidence
- Built by a Haiku builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
