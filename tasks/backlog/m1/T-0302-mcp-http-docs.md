---
id: T-0302
title: Document the streamable HTTP mode on the MCP docs page
kind: chore
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0031
implements: []
depends_on: [T-0300, T-0301, T-0436]
awaits: []
lanes: []
touches: [packages/mcp/src/guide.ts, packages/mcp/src/guide.test.ts, apps/gallery/src/docs/mcp-page.tsx, apps/gallery/src/docs/pages.test.tsx]
reuses: []
profile: ""
relates_to: [T-0034]
derived_from: "T-0031 draft — clients that cannot spawn processes"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0300, T-0301, T-0436]
---

## Outcome
A developer whose client cannot spawn processes can read on the MCP docs page how to start the server with `--http` and point the client at its URL.

## Out of scope
- The flag and server — T-0300, T-0301.
- The VS Code portable config — T-0034 (done; its section is the last entry of `mcpClientSections`, which this task leaves as it is).
- Copying `http-constants.ts` into the CLI's gallery bundle: T-0434 lists `packages/mcp/src/http-constants.ts` in its copy set (AC1), so the new `guide.ts` import resolves in the bundle; the file exists before T-0434 starts because T-0434 depends on T-0300, which creates it.

## Acceptance criteria
- AC1. Given `mcpHttpSection` from `packages/mcp/src/guide.ts`, when its code blocks are read, then the `sh` block is exactly `npx -y @jplimack/styles-mcp --http --port 3100` built from `MCP_RUN` and `DEFAULT_HTTP_PORT`, and the `json` block parses to `{ mcpServers: { "jplimack-styles": { type: "http", url: "http://127.0.0.1:3100/mcp" } } }` built from `LOOPBACK_HOST`, `DEFAULT_HTTP_PORT` and `MCP_HTTP_PATH`.
- AC2. Given the gallery MCP page, when `renderToString(<McpPage />)` runs, then the HTML contains `<h3 id="guide-http">Streamable HTTP</h3>` at an index after `Connect your tool` and before `id="guide-repo-config"`, and contains `over stdio, or over streamable HTTP with <code>--http</code>` (the new "What it does" wording); the existing `pages.test.tsx` axe and single-h1 checks for "MCP server" still pass.

## Cases not decided here
None: the section is static text; every value in it comes from a constant checked by AC1.

## Tests to write first
- AC1 — "the HTTP section uses the server's real port, host and path" — `packages/mcp/src/guide.test.ts`, vitest project `mcp` — takes the code blocks with the helper below; asserts `codeBlock(mcpHttpSection, "sh").code` `toBe("npx -y @jplimack/styles-mcp --http --port 3100")`, `codeBlock(mcpHttpSection, "json").filename` `toBe(".mcp.json")` and `JSON.parse(codeBlock(mcpHttpSection, "json").code)` `toEqual` the object in AC1 — fails until implemented because `mcpHttpSection` is not exported (the import is `undefined`, so reading `.blocks` throws).
  Add `mcpHttpSection,` to the `./guide.ts` import list after `mcpClientSections,` (`type GuideBlock` and `type GuideSection` are already imported there). The helper and the test, added to `guide.test.ts` after `files` and before the first `describe.each` (prototyped; typechecks under `packages/mcp/tsconfig.json`):
  ```ts
  function codeBlock(section: GuideSection, language: string): Extract<GuideBlock, { kind: "code" }> {
    const block = section.blocks.find(
      (entry): entry is Extract<GuideBlock, { kind: "code" }> =>
        entry.kind === "code" && entry.language === language,
    );
    if (!block) throw new Error(`${section.id}: no ${language} code block`);
    return block;
  }

  it("the HTTP section uses the server's real port, host and path", () => {
    expect(codeBlock(mcpHttpSection, "sh").code).toBe(
      "npx -y @jplimack/styles-mcp --http --port 3100",
    );
    expect(codeBlock(mcpHttpSection, "json").filename).toBe(".mcp.json");
    expect(JSON.parse(codeBlock(mcpHttpSection, "json").code)).toEqual({
      mcpServers: { "jplimack-styles": { type: "http", url: "http://127.0.0.1:3100/mcp" } },
    });
  });
  ```
- AC2 — "the MCP page documents streamable HTTP" — append to `apps/gallery/src/docs/pages.test.tsx` (vitest project `docs`; `renderToString` and `McpPage` are already imported) — fails because the page has no `guide-http` section (`indexOf` returns `-1`, which is not greater than the `Connect your tool` index) and the prose says only "over stdio (binary":
  ```tsx
  it("the MCP page documents streamable HTTP", () => {
    const html = renderToString(<McpPage />);
    const connect = html.indexOf("Connect your tool");
    const http = html.indexOf('<h3 id="guide-http">Streamable HTTP</h3>');
    expect(connect).not.toBe(-1);
    expect(http).toBeGreaterThan(connect);
    expect(http).toBeLessThan(html.indexOf('id="guide-repo-config"'));
    expect(html).toContain("over stdio, or over streamable HTTP with <code>--http</code>");
  });
  ```

## Provides
- `export const mcpHttpSection: GuideSection` in `packages/mcp/src/guide.ts` (id `"http"`, title `"Streamable HTTP"`).

## Relies on
- T-0301 — the `--http` and `--port` flags parsed by `parseCliArgs(argv: readonly string[]): CliOptions`, which the documented command `npx -y @jplimack/styles-mcp --http --port 3100` uses.
- T-0436 — ordering only: it edited `packages/mcp/src/guide.ts` and `packages/mcp/src/guide.test.ts` (the lucide install note, tested by `"says to install lucide-react before pasting examples that import icons"`), the same files this task edits, so this task starts from its version of both.
- T-0300 — `DEFAULT_HTTP_PORT`, `LOOPBACK_HOST`, `MCP_HTTP_PATH` from `packages/mcp/src/http-constants.ts`. Import from that file only: `http.ts` pulls in `node:http`, which must not reach the gallery bundle.

## Contract
None: docs only.

## Measurement
- Benchmark: None: static docs.
- Eval gate: None.

## Telemetry
None: docs.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Re-checked 2026-11-29 against main after wave 3 (a35c1f2) on a scratch copy: guide.ts still has no imports, `mcpClientSections` (line 655) is followed by `mcpRepoSection`, `prose`/`code` helpers at lines 37–39, `guide.test.ts` imports `type GuideBlock`, `type GuideSection` and `mcpClientSections` and has no `codeBlock` helper; Build notes 2–3 and both tests applied: `make test FILTER=guide` 19 passed, `make test FILTER=pages` 28 passed, `tsc` clean for every workspace and `tools`, `make gallery-build` succeeds, Biome clean on the touched files (the test above is already Biome-formatted). Earlier pre-flight, after wave 2: `http-constants.ts` exports `MCP_HTTP_PATH = "/mcp"`, `DEFAULT_HTTP_PORT = 3100`, `LOOPBACK_HOST = "127.0.0.1"`; `MCP_RUN` is `["npx", "-y", MCP_PACKAGE_NAME]` (module-private, guide.ts line 615); `GuideSectionView` takes `level?: 2 | 3` and renders `<h3 id="guide-${section.id}">`; `mcpRepoSection.id` is `"repo-config"`. Build notes 2–3 and both tests were applied to a copy of main: the two new tests and all of `guide.test.ts` and `pages.test.tsx` pass (30 tests), and `tsc` for `packages/mcp` and `apps/gallery` is clean. Biome only reflows the new test lines (`make fmt`). Exemplar: `mcpRepoSection` in `guide.ts` (a `GuideSection` with a `.mcp.json` code block built by `JSON.stringify`) and the existing `"the project page explains icons"` test in `pages.test.tsx`.

## Build notes
1. Read `packages/mcp/src/guide.ts` (`mcpClientSections`, `prose`/`code` helpers, `MCP_RUN`), `apps/gallery/src/docs/mcp-page.tsx`, `apps/gallery/src/docs/guide-view.tsx`.
2. In `guide.ts` add `import { DEFAULT_HTTP_PORT, LOOPBACK_HOST, MCP_HTTP_PATH } from "./http-constants.ts";` as the first statement, between the opening doc comment (lines 1–6) and `export type TailwindSetup` (the file has no imports today), and export `mcpHttpSection` after `mcpClientSections`. The `sh` code is `` `${MCP_RUN.join(" ")} --http --port ${DEFAULT_HTTP_PORT}` `` (no filename); the `json` code is `JSON.stringify({ mcpServers: { [MCP_SERVER_NAME]: { type: "http", url: \`http://${LOOPBACK_HOST}:${DEFAULT_HTTP_PORT}${MCP_HTTP_PATH}\` } } }, null, 2)` with filename `.mcp.json`. Section blocks, in order: prose "Clients that cannot start a local process can connect over streamable HTTP instead. Start the server in a terminal; it listens on 127.0.0.1 only and keeps no sessions."; the `sh` code block; prose "Then point the client at the URL. Keep the terminal open while you work."; the `json` code block with filename `.mcp.json`; prose "Anything on this machine can reach that port while the server runs, and it has no authentication, so stop it when you are done. Requests from other hosts or web origins are refused."
3. In `mcp-page.tsx`, render `<GuideSectionView section={mcpHttpSection} level={3} />` after the `mcpClientSections` map and before `mcpRepoSection`. In the "What it does" template string, replace `runs on your machine over stdio (binary \`${MCP_BIN_NAME}\`).` with `runs on your machine over stdio, or over streamable HTTP with \`--http\` (binary \`${MCP_BIN_NAME}\`).` and leave the rest of the string as it is.
4. Browser check: `make gallery`, open http://localhost:5173/#/docs/mcp. In light and in dark: inside "Connect your tool", the `h3` "Streamable HTTP" appears after "VS Code" and before "This repository's .mcp.json", styled like the "VS Code" `h3`; its first `.g-code` block's bar label reads `sh` and its text is `npx -y @jplimack/styles-mcp --http --port 3100`; the second's label reads `.mcp.json` and contains `http://127.0.0.1:3100/mcp`; all text is readable against its background. At 375 px width the page has no horizontal scroll (long lines scroll inside the `pre`).
5. Gates, in order: `make fmt` (unsandboxed), `make typecheck`, `make test FILTER=guide`, `make test FILTER=pages`, `make test`, `make gallery-build`, `make lint` (unsandboxed). When an unsandboxed run is refused, report that gate as not run.

## Evidence
- Built by a Haiku builder from this specification, commit b6dbf17, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-react18`: 2414 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make mcp-inspect`: 12 tools over stdio and http. `make examples-check`: 537 snippets, 0 errors. `make gallery-budget`: within budget. `make test-e2e`: 5 passed. `make test-consumers`: 3 built.
- Browser checks were not run: the owner asked to stop browser testing.
