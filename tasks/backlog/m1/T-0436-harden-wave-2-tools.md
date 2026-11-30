---
id: T-0436
title: Close the gaps the wave-2 review found in the build tools and docs
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [tools/zip.ts, tools/zip.test.ts, tools/snippet-typecheck.ts, tools/snippet-typecheck.test.ts, tools/logical-properties.test.ts, tools/listening.ts, tools/listening.test.ts, tools/mcp-smoke.ts, packages/mcp/src/guide.ts, packages/mcp/src/guide.test.ts]
reuses: []
profile: ""
relates_to: [T-0421, T-0313, T-0262, T-0301, T-0311]
derived_from: "Opus review of the wave-2 merge (commit 0562cc9), follow-up findings 2, 3, 5, 6 and 9"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
Each gap the wave-2 review found in the build tooling is closed by a test that failed before the fix.

## Out of scope
- Mirroring arrow icons in examples; examples may stay left-to-right.
- VoiceOver list semantics for `list-style: none` lists across the library (a separate decision).
- Judging `box-shadow`, `translate` or `transform` offsets for direction: they have no logical form, so the guard names them as unjudged (AC3) instead of scanning them.
- Zip names that are only invalid on Windows beyond a drive letter (`a:b`, `CON`, trailing dots): allowed, as T-0421 allows them.
- Other sections of `guide.ts`: T-0302 adds `mcpHttpSection`, T-0211 edits `chartsSection` and `perComponentCssSection`; this task edits only `iconsSection`.

## Acceptance criteria
- AC1. Given a zip entry named `a//b`, `a/`, `./a`, `a/./b`, `C:/x`, `c:x` or `a\0b` (a NUL byte), when `zip([{ name, data: "x" }])` runs, then it throws `Error("zip: invalid or duplicate entry name: <name>")`, as it already does for `""`, `/x`, `a/../b` and `a\b`. Positive control: `zip` with the test file's existing `entries` (`a.txt`, `dir/b.svg`, `é.txt`) and with `[{ name: ".hidden/a.txt", data: "x" }, { name: "notes/v1.2:draft.txt", data: "x" }]` does not throw.
- AC2. Given a `workDir` that already holds `stale.tsx` containing a type error, when `typecheckSnippets([ok], sourcePackagePaths(), workDir)` runs, then it returns `[]` (no diagnostic from `stale.tsx`). Positive control: with the same `workDir`, `typecheckSnippets([bad], sourcePackagePaths(), workDir)` returns diagnostics whose ids are exactly `["bad"]`.
- AC3. Given the CSS `.a { background-position: right 4px top; object-position: left top; mask-position: 100% 0; box-shadow: 2px 0 red; translate: 4px 0; transform: translateX(4px) }`, when `physicalDeclarations` (in `tools/logical-properties.test.ts`) reads it, then it returns exactly `[{ selector: ".a", property: "background-position" }, { selector: ".a", property: "object-position" }]`, and the test's title names `box-shadow`, `translate` and `transform` as offsets it cannot judge.
- AC4. Given a child process that exits before printing `listening on <url>`, when `waitForListening(child, 10_000)` from `tools/listening.ts` runs, then it rejects with `Error("HTTP server exited before listening (code 3, signal null)")` (for `process.exit(3)`) in under 1000 ms; given a child that prints `listening on http://127.0.0.1:1/mcp` on stderr, it resolves with `"http://127.0.0.1:1/mcp"`; and `tools/mcp-smoke.ts` uses it, so `make mcp-inspect` fails within a second when the HTTP server exits early.
- AC5. Given `setupGuide("none", false)`, when it is rendered, then it contains `The component examples, here and from \`styles_get_component\`, import their icons from lucide-react, so install it before you paste one that does.`

## Cases not decided here
- AC1, a name that differs from another only by case: allowed (T-0421, Cases not decided here).
- AC2, a `workDir` holding other non-`.tsx` files (a stale `tsconfig.json`): `typecheckSnippets` overwrites `tsconfig.json` on every run; other files are ignored because tsc reads only the `files` list. Decided here; no criterion.
- AC3, `inset` shorthands (`inset: 0 auto 0 0`) and `background-position-y`: not physical-left/right keywords, not scanned. `background-position-x` is scanned by the same pattern; no fixture line needs it.
- AC4, a child whose stderr is not piped: `waitForListening` rejects with `Error("waitForListening needs the child's stderr piped")`; no caller does this, so no criterion.
- AC4, the child exits after it printed the URL: the promise has already resolved; later exits are the smoke's own concern (it kills the child on exit).

## Tests to write first
- AC1 — "rejects the unsafe entry name %j" — `tools/zip.test.ts` (vitest project `tools`) — extend the existing `it.each` list from `["", "/x", "a/../b", "a\\b"]` to `["", "/x", "a/../b", "a\\b", "a//b", "a/", "./a", "a/./b", "C:/x", "c:x", "a\0b"]`; each asserts `() => zip([{ name, data: "x" }])` throws `` `zip: invalid or duplicate entry name: ${name}` `` — fails before: `zip` accepts the seven new names (its check only tests `""`, a leading `/`, `\` and a `..` segment).
- AC1 positive control — "accepts dot-prefixed segments and a colon after the first character" — same file, new `it` — asserts `() => zip([{ name: ".hidden/a.txt", data: "x" }, { name: "notes/v1.2:draft.txt", data: "x" }])` does not throw — passes before and after; it fails if the new check rejects too much.
- AC2 — "ignores .tsx files an earlier run left in the work directory" — `tools/snippet-typecheck.test.ts` (vitest project `tools`), new `it` with timeout `TSC_TEST_TIMEOUT_MS` — `mkdirSync(workDir, { recursive: true })`, `writeFileSync(join(workDir, "stale.tsx"), 'export const stale: number = "no";')`, then asserts `typecheckSnippets([ok], sourcePackagePaths(), workDir)` `toEqual([])` and `typecheckSnippets([bad], sourcePackagePaths(), workDir).map((d) => d.id)` `toEqual(["bad"])` — fails before: the tsconfig `include: ["*.tsx"]` picks up `stale.tsx`, so the first call returns `[{ id: "stale", line: 1, message: "Type 'string' is not assignable to type 'number'." }]` (prototyped 2026-11-29).
- AC3 — "flags left and right positions but cannot judge box-shadow, translate or transform offsets" — `tools/logical-properties.test.ts` (vitest project `tools`), new `it` inside `describe("component stylesheets")` — asserts `physicalDeclarations(POSITION_FIXTURE)` `toEqual([{ selector: ".a", property: "background-position" }, { selector: ".a", property: "object-position" }])` — fails before: `physicalDeclarations` returns `[]` (it scans no position property).
- AC4 — "rejects within a second when the server exits before listening" — new `tools/listening.test.ts` (vitest project `tools`) — `await expect(waitForListening(node("process.exit(3)"), TIMEOUT_MS)).rejects.toThrow("HTTP server exited before listening (code 3, signal null)")` and `performance.now() - started` `toBeLessThan(1000)` — fails before: `./listening.ts` does not exist.
- AC4 positive control — "resolves with the URL the server prints" — same file — `await expect(waitForListening(node('console.error("listening on http://127.0.0.1:1/mcp"); setInterval(() => {}, 1000);'), TIMEOUT_MS)).resolves.toBe("http://127.0.0.1:1/mcp")` — fails before: `./listening.ts` does not exist.
- AC5 — "says to install lucide-react before pasting examples that import icons" — `packages/mcp/src/guide.test.ts` (vitest project `mcp`), new `it` inside `describe("setupGuide")` — asserts `setupGuide("none", false)` `toContain` the AC5 sentence exactly — fails before: the icons section says only "install it only if you use it".

## Provides
- `tools/listening.ts`: `export function waitForListening(child: ChildProcess, timeoutMs: number): Promise<string>` — resolves with the first `listening on (http://\S+)` URL on the child's stderr, echoing every stderr line to `process.stderr`; rejects when the child exits or errors first (AC4) or after `timeoutMs`.
- `tools/zip.ts` `zip`: never accepts an entry name with an empty, `.` or `..` segment, a backslash, a NUL byte or a leading drive letter (AC1); error message unchanged.
- `tools/snippet-typecheck.ts` `typecheckSnippets`: never reports a file other than the snippets passed in this call (AC2).

## Relies on
None from a pending task: every file edited exists on main, from done tasks T-0421 (`tools/zip.ts`), T-0313 (`tools/snippet-typecheck.ts`), T-0262 (`tools/logical-properties.test.ts`), T-0301 (`tools/mcp-smoke.ts`) and T-0310 (the guide's icons section). The vitest projects `tools` and `mcp` exist in `vitest.config.ts`; this task does not edit it.

## Contract
None for published packages: the tools are internal. The setup guide (served by `styles_get_setup_guide` and the gallery's project page) gains one sentence; nothing is removed or renamed.

## Measurement
- Benchmark: None: correctness fixes; AC4's under-1000 ms bound is the only timing, asserted in its test.
- Eval gate: None.

## Telemetry
None: build tooling.

## Fixtures
Inline in each test: the zip names (AC1), `stale.tsx` written into the test's own `workDir` (AC2), `POSITION_FIXTURE` (AC3), two `node -e` child processes (AC4).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Groomed 2026-11-29 from the review draft. Every step was prototyped on a copy of main with the pinned Node 26.13.1 and tsc: the AC1–AC5 tests pass after the change, the AC2 test returns the `stale` diagnostic before it, `make mcp-inspect`'s script (`tools/mcp-smoke.ts`) still passes over stdio and http with `waitForListening`, and `tsc -p tools/tsconfig.json` and `tsc -p packages/mcp/tsconfig.json` are clean. Biome reports only formatting on the edited test files, which `make fmt` fixes. Exemplar: `tools/zip.ts` with `tools/zip.test.ts` (T-0421) for the new `tools/listening.ts` module and its test; every other change extends the test file already beside its code. AC5 edits `iconsSection` in `packages/mcp/src/guide.ts`, not `setup-guide.ts` (which only renders it). Executor: sonnet (five small edits across eight files).

## Build notes
1. Read `tools/zip.ts`, `tools/zip.test.ts`, `tools/snippet-typecheck.ts`, `tools/snippet-typecheck.test.ts`, `tools/logical-properties.test.ts`, `tools/mcp-smoke.ts`, and `iconsSection` in `packages/mcp/src/guide.ts`.
2. `tools/zip.ts` (AC1). After `const END_RECORD_LENGTH = 22;` add:
   ```ts
   /** Path segments that make a name empty, absolute or escape the archive root. */
   const UNSAFE_SEGMENTS = new Set(["", ".", ".."]);
   const DRIVE_LETTER = /^[A-Za-z]:/;
   ```
   In `assertValidNames`, replace the two-line statement that starts `const unsafe =` and ends `name.split("/").includes("..");` with:
   ```ts
       const unsafe =
         name.split("/").some((segment) => UNSAFE_SEGMENTS.has(segment)) ||
         name.includes("\\") ||
         name.includes("\0") ||
         DRIVE_LETTER.test(name);
   ```
   (`""` and `/x` are still rejected: their split has an empty segment.) In `tools/zip.test.ts`, extend the `it.each` list as in Tests to write first, and add after the `"accepts the valid names in the packing example"` test:
   ```ts
     it("accepts dot-prefixed segments and a colon after the first character", () => {
       expect(() =>
         zip([
           { name: ".hidden/a.txt", data: "x" },
           { name: "notes/v1.2:draft.txt", data: "x" },
         ]),
       ).not.toThrow();
     });
   ```
3. `tools/snippet-typecheck.ts` (AC2). In the tsconfig object written by `typecheckSnippets`, replace `include: ["*.tsx"],` with `files: snippets.map(({ id }) => \`${id}.tsx\`),`. Nothing else changes. In `tools/snippet-typecheck.test.ts`, add `writeFileSync` to the `node:fs` import and add this test inside `describe("typecheckSnippets")`, before `"skips tsc for no snippets and rejects duplicate or unsafe ids"`:
   ```ts
     it(
       "ignores .tsx files an earlier run left in the work directory",
       () => {
         mkdirSync(workDir, { recursive: true });
         writeFileSync(join(workDir, "stale.tsx"), 'export const stale: number = "no";');
         expect(typecheckSnippets([ok], sourcePackagePaths(), workDir)).toEqual([]);
         expect(typecheckSnippets([bad], sourcePackagePaths(), workDir).map((d) => d.id)).toEqual([
           "bad",
         ]);
       },
       TSC_TEST_TIMEOUT_MS,
     );
   ```
4. `tools/logical-properties.test.ts` (AC3). After `const PHYSICAL_KEYWORD = /^(?:left|right)\b/;` add:
   ```ts
   const POSITION_PROPERTY = /^(?:background-position(?:-x)?|object-position|mask-position)$/;
   const POSITION_KEYWORD = /\b(?:left|right)\b/;
   ```
   In `physicalDeclarations`'s `flush`, make the `physical` expression:
   ```ts
       const physical =
         PHYSICAL_PROPERTY.test(property) ||
         (PHYSICAL_KEYWORD_PROPERTY.test(property) && PHYSICAL_KEYWORD.test(value)) ||
         (POSITION_PROPERTY.test(property) && POSITION_KEYWORD.test(value));
   ```
   Before `const NOPE: PhysicalByDesign = {` add:
   ```ts
   const POSITION_FIXTURE =
     ".a { background-position: right 4px top; object-position: left top; mask-position: 100% 0; box-shadow: 2px 0 red; translate: 4px 0; transform: translateX(4px) }";
   ```
   Inside `describe("component stylesheets")`, before `"uses logical properties wherever direction matters"`, add:
   ```ts
     it("flags left and right positions but cannot judge box-shadow, translate or transform offsets", () => {
       expect(physicalDeclarations(POSITION_FIXTURE)).toEqual([
         { selector: ".a", property: "background-position" },
         { selector: ".a", property: "object-position" },
       ]);
     });
   ```
   No component stylesheet uses a left/right position keyword today (`skeleton.css` uses percentages), so `"uses logical properties wherever direction matters"` and `"keeps no stale physical-by-design entries"` still pass with `PHYSICAL_BY_DESIGN` unchanged.
5. New `tools/listening.ts` (AC4):
   ```ts
   import type { ChildProcess } from "node:child_process";
   import { createInterface } from "node:readline";

   const LISTENING = /listening on (http:\/\/\S+)/;

   /**
    * Resolves with the URL a server prints on stderr as `listening on <url>`. Rejects when the
    * process exits or fails to start first, or when `timeoutMs` passes. Echoes each stderr line.
    */
   export function waitForListening(child: ChildProcess, timeoutMs: number): Promise<string> {
     const { stderr } = child;
     if (!stderr) return Promise.reject(new Error("waitForListening needs the child's stderr piped"));
     return new Promise<string>((resolve, reject) => {
       const timer = setTimeout(
         () => reject(new Error(`HTTP server did not start within ${timeoutMs} ms`)),
         timeoutMs,
       );
       const settle = (error: Error) => {
         clearTimeout(timer);
         reject(error);
       };
       child.once("error", settle);
       child.once("exit", (code, signal) =>
         settle(new Error(`HTTP server exited before listening (code ${code}, signal ${signal})`)),
       );
       createInterface({ input: stderr }).on("line", (line) => {
         process.stderr.write(`${line}\n`);
         const match = LISTENING.exec(line);
         if (match) {
           clearTimeout(timer);
           resolve(match[1] ?? "");
         }
       });
     });
   }
   ```
6. New `tools/listening.test.ts`:
   ```ts
   import { type ChildProcess, spawn } from "node:child_process";
   import { afterEach, describe, expect, it } from "vitest";
   import { waitForListening } from "./listening.ts";

   const TIMEOUT_MS = 10_000;
   const PROMPT_MS = 1_000;

   const children: ChildProcess[] = [];

   function node(script: string): ChildProcess {
     const child = spawn(process.execPath, ["-e", script], { stdio: ["ignore", "ignore", "pipe"] });
     children.push(child);
     return child;
   }

   afterEach(() => {
     for (const child of children.splice(0)) child.kill();
   });

   describe("waitForListening", () => {
     it("rejects within a second when the server exits before listening", async () => {
       const started = performance.now();
       await expect(waitForListening(node("process.exit(3)"), TIMEOUT_MS)).rejects.toThrow(
         "HTTP server exited before listening (code 3, signal null)",
       );
       expect(performance.now() - started).toBeLessThan(PROMPT_MS);
     });

     it("resolves with the URL the server prints", async () => {
       const child = node(
         'console.error("listening on http://127.0.0.1:1/mcp"); setInterval(() => {}, 1000);',
       );
       await expect(waitForListening(child, TIMEOUT_MS)).resolves.toBe("http://127.0.0.1:1/mcp");
     });
   });
   ```
7. `tools/mcp-smoke.ts` (AC4): delete `import { createInterface } from "node:readline";` and `const LISTENING = /listening on (http:\/\/\S+)/;`; add `import { waitForListening } from "./listening.ts";` after the `./lib.ts` import; replace the whole statement inside the `try` that starts `const url = await new Promise<string>((resolve, reject) => {` and ends at its matching `});` (the timer, the `createInterface` listener and the `LISTENING` match) with `const url = await waitForListening(child, HTTP_START_TIMEOUT_MS);`. Keep `HTTP_START_TIMEOUT_MS`, the `spawn` call, the `process.on("exit")` kill and the `catch`/`finally` as they are.
8. `packages/mcp/src/guide.ts` (AC5): in `iconsSection.blocks`, directly after the first `prose(` call (the one whose text ends "install it only if you use it.") and before `code("sh", "pnpm add lucide-react")`, add:
   ```ts
       prose(
         "The component examples, here and from `styles_get_component`, import their icons from lucide-react, so install it before you paste one that does.",
       ),
   ```
   In `packages/mcp/src/guide.test.ts`, inside `describe("setupGuide")` before `"never contains a literal token"`, add:
   ```ts
     it("says to install lucide-react before pasting examples that import icons", () => {
       expect(setupGuide("none", false)).toContain(
         "The component examples, here and from `styles_get_component`, import their icons from lucide-react, so install it before you paste one that does.",
       );
     });
   ```
9. Gates, in order: `make fmt` (unsandboxed; Biome reflows the new test lines), `make typecheck`, `make test FILTER=zip`, `make test FILTER=snippet-typecheck`, `make test FILTER=logical-properties`, `make test FILTER=listening`, `make test FILTER=guide`, `make test`, `make mcp-inspect` (prints `mcp (stdio): 10 tools` and `mcp (http): 10 tools`), `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run.

## Evidence
- Built by a Sonnet builder from this specification, commit ff1f9cd, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2386 passed. `make test-react18`: 2386 passed.
- `make pack-check`: pass. `make test-consumers`: 3 built. `make mcp-inspect`: stdio and http ok. `make agent-verify-check`: pass. `make test-e2e`: 4 passed. `make generate-check`: pass.
- The independent review of this wave was stopped at the owner's request before it reported.
