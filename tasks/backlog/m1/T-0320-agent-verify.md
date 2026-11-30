---
id: T-0320
title: Verify an agent-written page validates and compiles with one command
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0033
implements: []
depends_on: [T-0313]
awaits: []
lanes: []
touches: [tools/agent-verify.ts, tools/agent-verify-check.ts, tools/agent-check/fixtures, tools/tsconfig.json, Makefile, .github/workflows/ci.yml]
reuses: [T-0313]
profile: ""
relates_to: [T-0321, T-0314]
derived_from: "E-004 'Proven when': a page that passes styles_validate_usage and builds"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0313]
---

## Outcome
Anyone can check a TSX page against E-004's bar (clean `styles_validate_usage` from the built MCP server, public imports only, compiles against the built package) with `make agent-verify PAGE=<file>`.

## Out of scope
- Producing the page with an agent — T-0321.
- Rendering or axe-checking the page — not part of E-004's bar; agent pages are not committed.

## Acceptance criteria
Output format (all criteria): on success the CLI prints one line `agent-verify: <file>: ok (<checked joined with ", ">)`, where `<file>` is the path exactly as passed and `<checked>` is the `No problems found in:` list in the server's order; on failure it prints `agent-verify: <file>: failed`, then each problem on its own line indented by two spaces, and exits 1.

- AC1. Given `tools/agent-check/fixtures/valid.page.tsx` (contents in Fixtures), when `bin/node-v26.13.1-*/bin/node tools/agent-verify.ts tools/agent-check/fixtures/valid.page.tsx` runs, then it exits 0 and prints exactly `agent-verify: tools/agent-check/fixtures/valid.page.tsx: ok (Card, CardHeader, CardTitle, CardContent, Button)`.
- AC2. Given `invalid-prop.page.tsx` (`<Button variant="primary">`), when it is verified, then it exits 1 and the output contains the server's issue line text `` `variant="primary"` is not valid. Use one of: "solid" ``. Positive control: AC1 through the same command and the same observer exits 0.
- AC3. Given `invalid-import.page.tsx` (imports from `@jplimack/styles/dist/index.js`), when it is verified, then it exits 1 and the output contains `import "@jplimack/styles/dist/index.js" is not a public entry point`.
- AC4. Given `invalid-type.page.tsx` (`<Pagination count="ten" />`; `validateUsage` is silent because `count: number` is not a string-literal union), when it is verified, then it exits 1 and the output contains `tsc:4: Type 'string' is not assignable to type 'number'.`
- AC5. Given `no-components.page.tsx` (no library components), when it is verified, then it exits 1 and the output contains `  no library components found`.
- AC6. Given `make agent-verify-check`, when it runs, then it runs `tools/agent-verify-check.ts`, which verifies each fixture as a child process and fails (the script exits 1, naming the fixture, so `make agent-verify-check` exits 2) unless the exit status and output match AC1–AC5's expectations exactly; `make ci` and the `matrix.target` list in `.github/workflows/ci.yml` include `agent-verify-check`.

## Cases not decided here
- `PAGE` unset — the target fails with `usage: make agent-verify PAGE=<value>` (the Makefile's `require-var` macro).
- A file that does not exist — `agent-verify` exits 1 with the problem `cannot read <file>` (Build notes 2a); not in the check table.
- No file argument to the CLI — prints `usage: node tools/agent-verify.ts <file>` and exits 1; not in the check table.
- Several pages at once — not supported here; T-0321 calls `verifyPage` once per page.

## Tests to write first
Write the five fixtures and `tools/agent-verify-check.ts` (its `CHECKS` table, Build notes 4) first. Until `tools/agent-verify.ts` exists, every child process exits 1 with Node's "Cannot find module" error, so each row below fails for that reason; each later fails again until the named step of Build notes 2 is written.
- AC1 — `CHECKS` row `{ fixture: "valid", status: 0, contains: "agent-verify: tools/agent-check/fixtures/valid.page.tsx: ok (Card, CardHeader, CardTitle, CardContent, Button)" }` — asserts status 0 and that the output includes that exact line; fails until steps 2a–2e exist.
- AC2 — row `{ fixture: "invalid-prop", status: 1, contains: '`variant="primary"` is not valid. Use one of: "solid"' }` — fails until step 2c forwards the server's issue lines.
- AC3 — row `{ fixture: "invalid-import", status: 1, contains: 'import "@jplimack/styles/dist/index.js" is not a public entry point' }` — fails until step 2b.
- AC4 — row `{ fixture: "invalid-type", status: 1, contains: "tsc:4: Type 'string' is not assignable to type 'number'." }` — fails until step 2d.
- AC5 — row `{ fixture: "no-components", status: 1, contains: "  no library components found" }` — fails until step 2c.
- AC6 — `make agent-verify-check` exits 0 only when all five rows pass; before the work the target does not exist (`make: *** No rule to make target`); `grep -q 'agent-verify-check' .github/workflows/ci.yml` and `grep -q '^ci:.*agent-verify-check' Makefile` both fail before Build notes 5.

## Provides
- `tools/agent-verify.ts`:
  - `export interface VerifyResult { file: string; ok: boolean; checked: string[]; problems: string[] }`
  - `export async function verifyPage(file: string): Promise<VerifyResult>` (starts the built MCP server over stdio once per call; importing the module has no side effects)
  - `export const ALLOWED_IMPORTS = /^(@jplimack\/styles(\/charts(\/financial)?)?|react|react-dom|lucide-react)$/`
  - CLI: `$(NODE) tools/agent-verify.ts <file>` (run as `make agent-verify PAGE=<file>`, or directly as `bin/node-v26.13.1-*/bin/node tools/agent-verify.ts <file>`); exit 0 when `ok`, else 1; output format in Acceptance criteria.
- `tools/agent-verify-check.ts` (the fixture table runner) and the five fixtures in `tools/agent-check/fixtures/`.
- Make targets `agent-verify` (`PAGE=` required; depends on `build`) and `agent-verify-check` (depends on `build`), both in the Quality section; `agent-verify-check` added to `ci` and the CI matrix (AC6).

## Relies on
- T-0313 — `export function typecheckSnippets(snippets: readonly Snippet[], paths: PackagePaths, workDir: string): SnippetDiagnostic[]`, `export interface SnippetDiagnostic { id: string; line: number; message: string }` and `export function builtPackagePaths(root?: string): PackagePaths` from `tools/snippet-typecheck.ts`.
- Existing: the built server `packages/mcp/dist/bin.js` and its `styles_validate_usage` tool (text formats in `packages/mcp/src/server.ts`: `No problems found in: <names>.`, issue lines `- <Name>: <message>`, `Could not read these tags, so they were not checked: …`, `No library components found in this code.`); `Client` and `StdioClientTransport` usage in `tools/mcp-smoke.ts`; `ROOT` and `fail` from `tools/lib.ts`; the `require-var` macro in `Makefile`.

## Contract
None: build tooling. New make targets `agent-verify`, `agent-verify-check`.

## Measurement
- Benchmark: one server start plus one `tsc` run per page; budget 30 s per page on CI — provisional: no evidence yet.
- Eval gate: None.

## Telemetry
None: build tooling; results go to stdout.

## Fixtures
Five pages in `tools/agent-check/fixtures/`, exactly as below (line numbers matter for AC4). Add `"exclude": ["agent-check/fixtures"]` to `tools/tsconfig.json` (beside `include`) so the invalid fixtures do not break `make typecheck`.

`valid.page.tsx`:
```tsx
import { Button, Card, CardContent, CardHeader, CardTitle } from "@jplimack/styles";
import { useState } from "react";

export function VisitorsPage() {
  const [count, setCount] = useState(0);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Visitors today</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{count} visitors</p>
        <Button onClick={() => setCount(count + 1)}>Add visitor</Button>
      </CardContent>
    </Card>
  );
}
```

`invalid-prop.page.tsx`:
```tsx
import { Button } from "@jplimack/styles";

export function SavePage() {
  return <Button variant="primary">Save</Button>;
}
```

`invalid-import.page.tsx`:
```tsx
import { Button } from "@jplimack/styles/dist/index.js";

export function SavePage() {
  return <Button>Save</Button>;
}
```

`invalid-type.page.tsx`:
```tsx
import { Pagination } from "@jplimack/styles";

export function ResultsPage() {
  return <Pagination count="ten" />;
}
```

`no-components.page.tsx`:
```tsx
export function P() {
  return <p>Hi</p>;
}
```

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `tools/mcp-smoke.ts` for the stdio MCP client and `tools/snippet-typecheck.ts` for the `tsc` half; `tools/agent-verify-check.ts` is the first fixture-table runner of its shape.

Pre-flighted 2026-11-29 against main after wave 2: `builtPackagePaths(root: string = ROOT)` and `typecheckSnippets` are in `tools/snippet-typecheck.ts`; `server.ts` prints exactly the four `styles_validate_usage` formats in Relies on; `validate.ts` words the AC2 issue `` `variant="primary"` is not valid. Use one of: "solid", "soft", "outline", "ghost", "link". ``; `Pagination`'s `count` is `number`; `require-var` and the `##@ Quality` section (`backlog-plan` last before `fmt`) are in the Makefile; the CI job holding `matrix.target` is `check`. Build notes 2–4 and the five fixtures were applied to a copy of main with the built packages: each fixture gives the AC1–AC5 output (AC2 and AC3 also print a `tsc:` line, which the `contains` checks allow), `agent-verify-check.ts` prints `ok` for all five rows, `tsc -p tools/tsconfig.json` with the fixtures excluded is clean, and Biome lint reports nothing. Both scripts start the MCP server and `tsc`, which run inside the command sandbox.

## Build notes
1. Read `tools/mcp-smoke.ts` (client over stdio), `packages/mcp/src/server.ts` (`styles_validate_usage` output strings), T-0313's `tools/snippet-typecheck.ts`, `tools/lib.ts`, `Makefile` (`require-var`, `mcp-inspect`), `.github/workflows/ci.yml`.
2. `verifyPage(file)` collects every problem rather than stopping at the first:
   a. `readFileSync(file, "utf8")`; on error return `{ file, ok: false, checked: [], problems: [\`cannot read ${file}\`] }`.
   b. For every match of `/(?:\bfrom|^\s*import)\s+["']([^"']+)["']/gm`, a specifier failing `ALLOWED_IMPORTS.test` adds `import "<specifier>" is not a public entry point`.
   c. Start the server exactly as `tools/mcp-smoke.ts` does (`StdioClientTransport` with `process.execPath` and `join(ROOT, "packages/mcp/dist/bin.js")`, `stderr: "inherit"`), call `styles_validate_usage` with `{ code }`, join the text parts with `"\n"` as smoke does, and close the client in `finally`. Then: text starting `No library components found` → problem `no library components found`; for each line, a line starting `- <` → that line is a problem; a line starting `Could not read these tags` → that line is a problem; a line starting `No problems found in: ` → `checked` = the rest without the final `.`, split on `", "`.
   d. `const workDir = join(ROOT, "dist/agent-verify"); rmSync(workDir, { recursive: true, force: true });` then `typecheckSnippets([{ id: "page", code }], builtPackagePaths(), workDir)`; each diagnostic adds `tsc:${d.line}: ${d.message}`.
   e. Return `{ file, ok: problems.length === 0, checked, problems }`.
3. CLI, guarded so T-0321 can import `verifyPage` without side effects (`process.argv[1]` is `string | undefined` under `noUncheckedIndexedAccess`):
   ```ts
   const entry = process.argv[1];
   if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
     const file = process.argv[2];
     if (file === undefined) fail("usage: node tools/agent-verify.ts <file>");
     const result = await verifyPage(file);
     if (result.ok) {
       console.log(`agent-verify: ${file}: ok (${result.checked.join(", ")})`);
     } else {
       console.log(`agent-verify: ${file}: failed`);
       for (const problem of result.problems) console.log(`  ${problem}`);
       process.exitCode = 1;
     }
   }
   ```
4. `tools/agent-verify-check.ts`: `const CHECKS: ReadonlyArray<{ fixture: string; status: number; contains: string }>` holding the five rows of Tests to write first, in that order. For each row run `spawnSync(process.execPath, [join(ROOT, "tools/agent-verify.ts"), \`tools/agent-check/fixtures/${row.fixture}.page.tsx\`], { cwd: ROOT, encoding: "utf8" })`; `output = result.stdout + result.stderr`; when `result.status !== row.status` or `!output.includes(row.contains)`, call `fail(\`${row.fixture}.page.tsx: expected exit ${row.status} and output containing ${JSON.stringify(row.contains)}, got exit ${result.status}:\n${output}\`)`; otherwise print `ok ${row.fixture}.page.tsx`.
5. Makefile, in the Quality section after `backlog-plan` (GNU make 3.81: one command per line):
   ```make
   .PHONY: agent-verify
   agent-verify: build ## Check a page against E-004: make agent-verify PAGE=src/page.tsx
   	$(call require-var,PAGE)
   	$(NODE) tools/agent-verify.ts "$(PAGE)"

   .PHONY: agent-verify-check
   agent-verify-check: build ## Prove agent-verify accepts a good page and rejects bad ones.
   	$(NODE) tools/agent-verify-check.ts
   ```
   In the Makefile, add ` agent-verify-check` to the `ci:` prerequisites as the last name, directly before ` ## Run everything CI runs.`; leave every other name on that line as it is (other tasks add and rename names there in no fixed order); and add `, agent-verify-check` to the `check` job's `matrix.target` list in `.github/workflows/ci.yml` as the last entry, directly before its closing `]`; leave every other entry as it is.
6. Gates, in order: `make fmt` (unsandboxed), `make typecheck`, `make agent-verify-check`, `make agent-verify PAGE=tools/agent-check/fixtures/valid.page.tsx` (prints the AC1 line), `make test`, `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run.

## Evidence
- Built by a Sonnet builder from this specification, commit ff1f9cd, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2386 passed. `make test-react18`: 2386 passed.
- `make pack-check`: pass. `make test-consumers`: 3 built. `make mcp-inspect`: stdio and http ok. `make agent-verify-check`: pass. `make test-e2e`: 4 passed. `make generate-check`: pass.
- The independent review of this wave was stopped at the owner's request before it reported.
