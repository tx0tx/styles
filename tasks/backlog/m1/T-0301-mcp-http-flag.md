---
id: T-0301
title: Start the MCP server over HTTP with the --http flag
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: ""
implements: []
depends_on: [T-0300]
awaits: []
lanes: []
touches: [packages/mcp/src/cli.ts, packages/mcp/src/cli.test.ts, packages/mcp/src/bin.ts, tools/mcp-smoke.ts]
reuses: [T-0300]
profile: ""
relates_to: [T-0302]
derived_from: "E-004 (Agents build correct UI): the MCP server also runs over HTTP, with --http"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0300]
---

## Outcome
A developer can run `jp-styles-mcp --http [--port N]` to serve the tools over HTTP instead of stdio.

## Out of scope
- The HTTP server itself — T-0300.
- Docs — T-0302.
- A `--host` flag: the server binds to loopback only (T-0300).

## Acceptance criteria
- AC1. Given `parseCliArgs([])`, then it returns `{ transport: "stdio" }`; given `parseCliArgs(["--http"])` it returns `{ transport: "http", port: DEFAULT_HTTP_PORT }`; given `parseCliArgs(["--http", "--port", "0"])` it returns `{ transport: "http", port: 0 }`.
- AC2. Given each of `["--port", "4000"]` (no `--http`), `["--http", "--port", "65536"]`, `["--http", "--port", "-1"]`, `["--http", "--port", "3.5"]`, `["--http", "--port", "abc"]` and `["--verbose"]`, when `parseCliArgs` runs, then it throws a `CliUsageError` whose message contains the offending flag: `--port` for the first five inputs, `--verbose` for the last. Positive control: `["--http", "--port", "65535"]` returns port 65535 without throwing.
- AC3. Given the built package, when `make mcp-inspect` runs, then `tools/mcp-smoke.ts` calls every tool once over stdio and once over HTTP (spawning `process.execPath` with `packages/mcp/dist/bin.js --http --port 0` and reading the URL from its stderr line), prints the summary lines `mcp (stdio): <n> tools, <n> resources, <n> prompts` and `mcp (http): <n> tools, <n> resources, <n> prompts` with equal counts, and exits 0; if any tool errors over either transport it exits non-zero and the HTTP child process is no longer running.

## Cases not decided here
- Port in use: `bin.ts` prints `error: <message>` to stderr and exits 1 (covered by the catch in Build notes step 3; not unit-tested because it needs a second real server).
- Repeated `--port`: `node:util` `parseArgs` keeps the last value; accepted as is.
- `--help`: not offered; an unknown flag gets the usage text through `CliUsageError` (AC2).

## Tests to write first
- AC1 — "defaults to stdio and switches to HTTP on --http" — `packages/mcp/src/cli.test.ts`, vitest project `mcp` — asserts `parseCliArgs([])` `toEqual({ transport: "stdio" })`, `parseCliArgs(["--http"])` `toEqual({ transport: "http", port: 3100 })` (via `DEFAULT_HTTP_PORT`) and `parseCliArgs(["--http", "--port", "0"])` `toEqual({ transport: "http", port: 0 })` — fails until implemented because `./cli.ts` does not exist (module not found).
- AC2 — "rejects a port without --http, out-of-range or non-integer ports and unknown flags" — same file — `it.each` over the six `[argv, flag]` pairs asserts `expect(() => parseCliArgs(argv)).toThrow(CliUsageError)` and that the caught error's `message` `toContain(flag)`; a separate `it` asserts `parseCliArgs(["--http", "--port", "65535"])` `toEqual({ transport: "http", port: 65535 })` — fails for the same module-not-found reason.
- AC3 — "`make mcp-inspect` smokes both transports" — run `make mcp-inspect 2>&1 | tee $TMPDIR/inspect.txt`, then `grep -c -E '^mcp \((stdio|http)\): [0-9]+ tools, [0-9]+ resources, [0-9]+ prompts$' $TMPDIR/inspect.txt` prints `2` and the target exits 0 — fails before the change because `mcp-smoke.ts` prints only `mcp: <n> tools, <n> resources, <n> prompts` with no transport label, so the count is `0`.

## Provides
- `packages/mcp/src/cli.ts`:
  - `export type CliOptions = { transport: "stdio" } | { transport: "http"; port: number };`
  - `export class CliUsageError extends Error {}`
  - `export const USAGE = "usage: jp-styles-mcp [--http [--port <0-65535>]]";`
  - `export function parseCliArgs(argv: readonly string[]): CliOptions`
- `packages/mcp/src/bin.ts` behaviour: with `--http` it prints exactly `jplimack-styles MCP server listening on <url>` to stderr (one line, `<url>` from `RunningHttpServer.url`); `tools/mcp-smoke.ts` and T-0302's docs rely on that line.
- `make mcp-inspect` exercises both transports (AC3).

## Relies on
- T-0300 — `startHttpServer(data: StylesData, version: string, options: HttpServerOptions): Promise<RunningHttpServer>`, `RunningHttpServer.url`, `RunningHttpServer.close()`, and `DEFAULT_HTTP_PORT` from `packages/mcp/src/http-constants.ts`.

## Contract
New CLI flags `--http` and `--port` on the `jp-styles-mcp` binary. Running with no flags is unchanged (stdio). Additive, not breaking.

## Measurement
- Benchmark: None: start-up only.
- Eval gate: None: no retrieval.

## Telemetry
None: the one stderr status line above is the only output.

## Fixtures
None: `mcp-smoke.ts` uses the built package and its existing `CALLS` table.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `packages/mcp/src/bin.ts`, `tools/mcp-smoke.ts`, `tools/lib.ts` (`fail`, `ROOT`), and T-0300's `packages/mcp/src/http.ts`.
2. `parseCliArgs`: use `parseArgs` from `node:util` with `{ args: [...argv], options: { http: { type: "boolean" }, port: { type: "string" } }, strict: true, allowPositionals: false }`; catch the error it throws (`error instanceof TypeError`; its message names the flag, e.g. `Unknown option '--verbose'`) and rethrow `new CliUsageError(\`${error.message}\n${USAGE}\`)`; rethrow any other error unchanged. Declare the result as `let values: { http?: boolean | undefined; port?: string | undefined };` and assign it with `({ values } = parseArgs(...))` inside the `try` (this compiles under the repo's strict settings; checked with tsc 7.0.2). With no `--http` and no `--port` return `{ transport: "stdio" }`; with `--http` and no `--port` return `{ transport: "http", port: DEFAULT_HTTP_PORT }` (import `DEFAULT_HTTP_PORT` from `./http-constants.ts`). Port must match `/^\d+$/` and be ≤ 65535, else `CliUsageError("--port must be an integer from 0 to 65535")`. `--port` without `--http` → `CliUsageError("--port needs --http")`.
3. `bin.ts`: `const options = parseCliArgs(process.argv.slice(2))` inside try; on `CliUsageError` print `error.message` to stderr and `process.exit(2)`. For stdio keep the current code path and message. For HTTP: `const running = await startHttpServer(data, stylesPackage.version, { port: options.port })`, print the listening line, and on `SIGINT`/`SIGTERM` `await running.close()` then `process.exit(0)`. Any other start-up error: `console.error(\`error: ${message}\`)`, `process.exit(1)`.
4. `mcp-smoke.ts`: move the existing body into `async function smoke(client: Client, label: "stdio" | "http")` (same untested-tool check and per-tool `ok` lines, summary `mcp (<label>): N tools, N resources, N prompts`). Run it with the stdio transport, then spawn `process.execPath` with `[bin, "--http", "--port", "0"]` (`stdio: ["ignore", "inherit", "pipe"]`), read stderr lines until one matches `/listening on (http:\/\/\S+)/` (fail after `HTTP_START_TIMEOUT_MS = 10_000` via a `setTimeout` that rejects — this is a timeout guard in a tool, not a test sleep), connect a new `Client` (same name and version as the stdio one) with `new StreamableHTTPClientTransport(new URL(match[1] ?? ""))` (`?? ""` because capture groups are `string | undefined` under `noUncheckedIndexedAccess`; the regex guarantees the group), imported from `@modelcontextprotocol/sdk/client/streamableHttp.js`, run `smoke`, then kill the child in `finally`. Read the child's stderr with `createInterface({ input: child.stderr })` from `node:readline`, echoing each line to `process.stderr`, and clear the timeout once the line is found. Because `fail()` calls `process.exit`, which skips `finally`, also register `process.on("exit", () => { child.kill(); })` right after spawning, so a failing tool never leaves the server running.
5. Node `parseArgs` treats `--port -1` as an ambiguous option value and throws a `TypeError` whose message starts `Option '--port' argument is ambiguous`; `--port abc` and `--port 3.5` reach the integer check (all verified with the pinned Node 26.13.1). Both paths end in `CliUsageError`, so AC2 does not depend on which one fires.
6. Gates: `make typecheck`, `make test FILTER=packages/mcp/src/cli` (plain `FILTER=cli` also runs `packages/cli/src/cli.test.ts`), `make test`, `make mcp-inspect`, `make pack-check`, `make lint` (unsandboxed).

## Evidence
- Built by a Sonnet builder from this specification, merged after an independent Opus review of the wave-2 diff, commit 0562cc9, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2226 passed. `make test-react18`: 2226 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: stdio and http, 10 tools. `make generate-check`: pass.
