---
id: T-0300
title: Serve the MCP tools over loopback streamable HTTP
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0031
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/mcp/src/http.ts, packages/mcp/src/http-constants.ts, packages/mcp/src/http.test.ts]
reuses: []
profile: ""
relates_to: [T-0301, T-0302]
derived_from: "AGENTS.md#outcomes — agents build correct UI from the MCP server; T-0031 draft"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
An MCP client that cannot spawn processes can call every styles tool over HTTP at `http://127.0.0.1:<port>/mcp`.

## Out of scope
- The `--http` / `--port` command-line flags and the HTTP pass of `make mcp-inspect` — T-0301.
- Docs and the gallery MCP page — T-0302.
- Binding to anything other than `127.0.0.1`, authentication, TLS, sessions, resumability (SSE event store) and server-initiated notifications. The server is stateless and read-only; a non-loopback bind would need authentication and is not offered.

## Acceptance criteria
- AC1. Given `startHttpServer(data, "0.0.0-test", { port: 0 })` has resolved, when an SDK `Client` connects with `StreamableHTTPClientTransport(running.url)` and calls `listTools()`, then `tools.map((tool) => tool.name).sort()` equals `TOOL_DOCS.map((doc) => doc.name).sort()`, and `callTool({ name: "styles_get_component", arguments: { name: "button" } })` returns text containing `# Button`.
- AC2. Given the running server, when its URL is read, then `running.url.hostname` is `127.0.0.1`, `running.url.pathname` is `/mcp`, and `running.server.address()` reports address `127.0.0.1`.
- AC3. Given the running server, when a POST `initialize` request is sent with header `Host: evil.example`, then the response status is 403 and nothing is dispatched to the MCP server. Positive control: the same request built by the same helper with `Host: localhost:<port>` returns 200 and a JSON body with `result.serverInfo.name === "jplimack-styles"`.
- AC4. Given the running server, when a POST `initialize` request carries `Origin: https://evil.example`, then the status is 403. Positive control: the same request with `Origin: http://localhost:<port>` returns 200.
- AC5. Given the running server, when `GET /mcp` is sent the status is 405 with header `Allow: POST`; when `POST /other` is sent the status is 404; and `running.server.requestTimeout`, `.headersTimeout` and `.keepAliveTimeout` equal `REQUEST_TIMEOUT_MS`, `HEADERS_TIMEOUT_MS` and `KEEP_ALIVE_TIMEOUT_MS`.

## Cases not decided here
- Port already in use — `startHttpServer` rejects with the listen error (Node `EADDRINUSE`); how the CLI reports it is decided by T-0301.
- `DELETE /mcp` — answered 405 exactly like GET (same branch, covered by the AC5 code path); not separately tested.
- A body over `MAX_BODY_BYTES` — answered 413 by the SDK transport's `maxRequestBodySize`; the SDK owns that behaviour and it is not retested here.
- Missing `Host` header — treated as a forbidden host (403), same branch as AC3.

## Tests to write first
Before the work every test fails at import, because `./http.ts` does not exist. Each line also names the assertion that a server without the corresponding piece of the work would fail.

- AC1 — "lists every documented tool and answers a tool call over HTTP" — `packages/mcp/src/http.test.ts`, vitest project `mcp` — asserts the sorted tool names `toEqual` the sorted `TOOL_DOCS` names, and the `styles_get_component` result text `toContain("# Button")` — fails until implemented because `./http.ts` does not export `startHttpServer`.
- AC2 — "binds to the loopback address only" — same file — asserts `running.url.hostname` `toBe("127.0.0.1")`, `running.url.pathname` `toBe("/mcp")`, and `running.server.address()` `toMatchObject({ address: "127.0.0.1" })` — fails because `startHttpServer` does not exist; a server that called `listen(port)` without a host would report `::`.
- AC3 — "refuses a request whose Host header is not loopback" (with the positive-control request in the same test) — same file — asserts `(await send(running, { host: "evil.example" })).status` `toBe(403)`, then `const allowed = await send(running, { host: \`localhost:${running.url.port}\` });` and asserts `allowed.status` `toBe(200)` and `JSON.parse(allowed.body).result.serverInfo.name` `toBe("jplimack-styles")` — fails because without the host check the forbidden request gets 200, not 403.
- AC4 — "refuses a cross-origin request" (with positive control) — same file — asserts `(await send(running, { origin: "https://evil.example" })).status` `toBe(403)` and `(await send(running, { origin: \`http://localhost:${running.url.port}\` })).status` `toBe(200)` — fails because without the origin check the first status is 200.
- AC5 — "rejects GET and unknown paths and sets explicit timeouts" — same file — asserts, for `const get = await send(running, { method: "GET" });`, `get.status` `toBe(405)` and `get.headers.allow` `toBe("POST")`, and `(await send(running, { path: "/other" })).status` `toBe(404)`, and `running.server.requestTimeout` / `.headersTimeout` / `.keepAliveTimeout` `toBe` `30_000` / `10_000` / `2_000` (via the exported constants) — fails because the SDK answers GET with 405 and `Allow: GET, POST, DELETE` (or opens an SSE stream), and Node's defaults are 300000 / 60000 / 5000.

Write the test helper `send(running: RunningHttpServer, options: { method?: "GET" | "POST"; path?: string; host?: string; origin?: string } = {}): Promise<{ status: number; headers: IncomingHttpHeaders; body: string }>` with `node:http` `request` (fetch cannot set `Host`). Defaults: method `POST`, path `MCP_HTTP_PATH`, host `` `127.0.0.1:${running.url.port}` ``, no `Origin`. It connects to `running.url.hostname:running.url.port`, sets the `Host` header to `options.host`, adds `Origin` only when `options.origin` is a string, and for POST sends `{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"t","version":"0"}}}` with headers `Content-Type: application/json` and `Accept: application/json, text/event-stream`. It resolves when the response ends, with `status = res.statusCode ?? 0`.

## Provides
- `packages/mcp/src/http-constants.ts` (no imports, safe for the browser bundle of the gallery):
  - `export const MCP_HTTP_PATH = "/mcp";`
  - `export const DEFAULT_HTTP_PORT = 3100;`
  - `export const LOOPBACK_HOST = "127.0.0.1";`
- `packages/mcp/src/http.ts`:
  - `export const REQUEST_TIMEOUT_MS = 30_000;`
  - `export const HEADERS_TIMEOUT_MS = 10_000;`
  - `export const KEEP_ALIVE_TIMEOUT_MS = 2_000;`
  - `export const MAX_BODY_BYTES = 1_048_576;`
  - `export interface HttpServerOptions { port: number }` (0 picks a free port)
  - `export interface RunningHttpServer { url: URL; server: import("node:http").Server; close(): Promise<void> }`
  - `export function startHttpServer(data: StylesData, version: string, options: HttpServerOptions): Promise<RunningHttpServer>`
- Guarantee: the server never listens on any address but `127.0.0.1` (AC2), and never dispatches a request whose `Host` or `Origin` hostname is not `localhost`, `127.0.0.1` or `[::1]` (AC3, AC4).

## Relies on
- Existing code only: `createStylesServer(data: StylesData, version: string): McpServer` in `packages/mcp/src/server.ts`; `StylesData` in `packages/mcp/src/data.ts`; `TOOL_DOCS` in `packages/mcp/src/tool-docs.ts`; `StreamableHTTPServerTransport` from `@modelcontextprotocol/sdk/server/streamableHttp.js` and `StreamableHTTPClientTransport` from `@modelcontextprotocol/sdk/client/streamableHttp.js` (SDK 1.32.2, already a dependency).

## Contract
New internal module `packages/mcp/src/http.ts`; not added to the package `exports` (only `bin.ts` uses it, via T-0301). No change to tools, resources or prompts. Additive, not breaking.

## Measurement
- Benchmark: none. Each POST builds a fresh `McpServer` (a few tool registrations over in-memory data); with no evidence of a hot path none is set.
- Size: `packages/mcp` has no size budget in `tools/pack-check.ts`; none added.
- Eval gate: None: no retrieval or ranking.

## Telemetry
None: a local developer tool; status lines go to stderr in T-0301.

## Fixtures
The generated manifest, tokens and brand JSON, imported exactly as `server.test.ts` imports them. No new fixtures.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `packages/mcp/src/server.ts`, `server.test.ts` (copy its JSON imports and `StylesData` cast), `bin.ts`, and the SDK types at `node_modules/.pnpm/@modelcontextprotocol+sdk@1.32.2_supports-color@7.2.0_zod@4.6.7/node_modules/@modelcontextprotocol/sdk/dist/esm/server/streamableHttp.d.ts` and `webStandardStreamableHttp.d.ts`.
2. Stateless mode is mandatory: the SDK throws "Stateless transport cannot be reused across requests" if a transport serves two requests. Omit `sessionIdGenerator`: leaving it out is stateless mode (the SDK 1.32.2 type is `sessionIdGenerator?: () => string`, documented "If not provided, session management is disabled (stateless mode)"). Do not write `sessionIdGenerator: undefined`, even though the SDK's own doc comment shows it: under `exactOptionalPropertyTypes` it is error TS2379. For every POST to `/mcp`:
   ```ts
   const mcp = createStylesServer(data, version);
   const transport = new StreamableHTTPServerTransport({
     enableJsonResponse: true,
     maxRequestBodySize: MAX_BODY_BYTES,
   });
   res.on("close", () => { void transport.close(); void mcp.close(); });
   await mcp.connect(transport);
   await transport.handleRequest(req, res);
   ```
   This lives in `async function dispatch(req: IncomingMessage, res: ServerResponse): Promise<void>` inside `startHttpServer`; the `createServer` listener is `(req, res) => { void handle(req, res); }` where `handle` runs the checks in step 3 and then `dispatch`. Wrap `dispatch` in try/catch: on a thrown error, when `res.headersSent` is `false`, answer 500 with the JSON-RPC error body below and message `Internal error`; when it is `true`, call `res.destroy()`.
3. Do not use the SDK's `allowedHosts` / `enableDnsRebindingProtection` options (deprecated in 1.32.2) or its Express middleware (Express is not our dependency). Write a private `isLoopbackHostname(value: string | undefined): boolean` that parses with `new URL(\`http://${host}\`).hostname` for `Host` and `new URL(origin).hostname` for `Origin` (catch parse errors → false) and accepts exactly `localhost`, `127.0.0.1`, `[::1]`. Check `Host` always, `Origin` only when the header is present. Check order per request: host → origin → path (404) → method (405) → dispatch.
4. Error responses are JSON with `Content-Type: application/json`: `{"jsonrpc":"2.0","error":{"code":-32000,"message":"<message>"},"id":null}`, with message and status: 403 `Forbidden host`, 403 `Forbidden origin`, 404 `Not found`, 405 `Method not allowed` (and header `Allow: POST`), 500 `Internal error`. Any method other than POST on `/mcp` (GET, DELETE, PUT) gets the 405.
5. Create the server with `createServer({ requestTimeout: REQUEST_TIMEOUT_MS, headersTimeout: HEADERS_TIMEOUT_MS, keepAliveTimeout: KEEP_ALIVE_TIMEOUT_MS }, listener)`; `listen(options.port, LOOPBACK_HOST)`; resolve on `listening` with `url = new URL(\`http://${LOOPBACK_HOST}:${address.port}${MCP_HTTP_PATH}\`)`, where `const address = server.address();` and, because its type is `AddressInfo | string | null`, `if (address === null || typeof address === "string") { reject(new Error("server has no TCP address")); return; }` comes first; reject on `error`. `close()` calls `server.closeAllConnections()` then `server.close()` wrapped in a promise.
6. In the test, close the server and the client in `afterAll`. Await every request; never wait on a timer.
7. Gates: `make typecheck`, `make test FILTER=http`, then `make test`, `make lint` (unsandboxed: Trunk's cache). No new dependencies.

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
