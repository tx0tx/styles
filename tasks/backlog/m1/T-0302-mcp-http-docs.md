---
id: T-0302
title: Document the streamable HTTP mode on the MCP docs page
kind: chore
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0031
implements: []
depends_on: [T-0300, T-0301]
awaits: []
lanes: []
touches: [packages/mcp/src/guide.ts, packages/mcp/src/guide.test.ts, apps/gallery/src/docs/mcp-page.tsx]
reuses: []
profile: ""
relates_to: [T-0034]
derived_from: "T-0031 draft — clients that cannot spawn processes"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
A developer whose client cannot spawn processes can read on the MCP docs page how to start the server with `--http` and point the client at its URL.

## Out of scope
- The flag and server — T-0300, T-0301.
- The VS Code portable config — T-0034 (also edits `guide.ts`; independent sections).
- Copying `http-constants.ts` into the CLI's gallery bundle: T-0434 lists `packages/mcp/src/http-constants.ts` in its copy set (AC1), so the new `guide.ts` import resolves in the bundle; the file exists before T-0434 starts because T-0434 depends on T-0300, which creates it.

## Acceptance criteria
- AC1. Given `mcpHttpSection` from `packages/mcp/src/guide.ts`, when its code blocks are read, then the `sh` block is exactly `npx -y @jplimack/styles-mcp --http --port 3100` built from `MCP_RUN` and `DEFAULT_HTTP_PORT`, and the `json` block parses to `{ mcpServers: { "jplimack-styles": { type: "http", url: "http://127.0.0.1:3100/mcp" } } }` built from `LOOPBACK_HOST`, `DEFAULT_HTTP_PORT` and `MCP_HTTP_PATH`.
- AC2. Given the gallery MCP page, when `renderToString(<McpPage />)` runs, then the HTML contains `<h3 id="guide-http">Streamable HTTP</h3>` at an index after `Connect your tool` and before `id="guide-repo-config"`, and contains `over stdio, or over streamable HTTP with <code>--http</code>` (the new "What it does" wording); the existing `pages.test.tsx` axe and single-h1 checks for "MCP server" still pass.

## Cases not decided here
None: the section is static text; every value in it comes from a constant checked by AC1.

## Tests to write first
- AC1 — "the HTTP section uses the server's real port, host and path" — `packages/mcp/src/guide.test.ts`, vitest project `mcp` — takes the code blocks with the helper below; asserts `codeBlock(mcpHttpSection, "sh").code` `toBe("npx -y @jplimack/styles-mcp --http --port 3100")`, `codeBlock(mcpHttpSection, "json").filename` `toBe(".mcp.json")` and `JSON.parse(codeBlock(mcpHttpSection, "json").code)` `toEqual` the object in AC1 — fails until implemented because `mcpHttpSection` is not exported (the import is `undefined`, so reading `.blocks` throws).
  The helper, added to `guide.test.ts` beside `files` (with `GuideSection` added to its type import from `./guide.ts`; it typechecks under `tsconfig.base.json`):
  ```ts
  function codeBlock(section: GuideSection, language: string): Extract<GuideBlock, { kind: "code" }> {
    const block = section.blocks.find(
      (entry): entry is Extract<GuideBlock, { kind: "code" }> =>
        entry.kind === "code" && entry.language === language,
    );
    if (!block) throw new Error(`${section.id}: no ${language} code block`);
    return block;
  }
  ```
- AC2 — "the MCP page documents streamable HTTP" — add to `apps/gallery/src/docs/pages.test.tsx` (vitest project `docs`) a test that renders `const html = renderToString(<McpPage />)` and asserts `html.indexOf('<h3 id="guide-http">Streamable HTTP</h3>')` is greater than `html.indexOf("Connect your tool")` (which is not `-1`) and less than `html.indexOf('id="guide-repo-config"')`, and `html` `toContain("over stdio, or over streamable HTTP with <code>--http</code>")` — fails because the page has no `guide-http` section (`indexOf` returns `-1`) and the prose says only "over stdio (binary".

## Provides
- `export const mcpHttpSection: GuideSection` in `packages/mcp/src/guide.ts` (id `"http"`, title `"Streamable HTTP"`).

## Relies on
- T-0301 — the `--http` and `--port` flags parsed by `parseCliArgs(argv: readonly string[]): CliOptions`, which the documented command `npx -y @jplimack/styles-mcp --http --port 3100` uses.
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

## Build notes
1. Read `packages/mcp/src/guide.ts` (`mcpClientSections`, `prose`/`code` helpers, `MCP_RUN`), `apps/gallery/src/docs/mcp-page.tsx`, `apps/gallery/src/docs/guide-view.tsx`.
2. In `guide.ts` add `import { DEFAULT_HTTP_PORT, LOOPBACK_HOST, MCP_HTTP_PATH } from "./http-constants.ts";` and export `mcpHttpSection` after `mcpClientSections`. The `sh` code is `` `${MCP_RUN.join(" ")} --http --port ${DEFAULT_HTTP_PORT}` `` (no filename); the `json` code is `JSON.stringify({ mcpServers: { [MCP_SERVER_NAME]: { type: "http", url: \`http://${LOOPBACK_HOST}:${DEFAULT_HTTP_PORT}${MCP_HTTP_PATH}\` } } }, null, 2)` with filename `.mcp.json`. Section blocks, in order: prose "Clients that cannot start a local process can connect over streamable HTTP instead. Start the server in a terminal; it listens on 127.0.0.1 only and keeps no sessions."; the `sh` code block; prose "Then point the client at the URL. Keep the terminal open while you work."; the `json` code block with filename `.mcp.json`; prose "Anything on this machine can reach that port while the server runs, and it has no authentication, so stop it when you are done. Requests from other hosts or web origins are refused."
3. In `mcp-page.tsx`, render `<GuideSectionView section={mcpHttpSection} level={3} />` after the `mcpClientSections` map and before `mcpRepoSection`. In the "What it does" template string, replace `runs on your machine over stdio (binary \`${MCP_BIN_NAME}\`).` with `runs on your machine over stdio, or over streamable HTTP with \`--http\` (binary \`${MCP_BIN_NAME}\`).` and leave the rest of the string as it is.
4. Browser check: `make gallery`, open http://localhost:5173/#/docs/mcp. In light and in dark: inside "Connect your tool", the `h3` "Streamable HTTP" appears after "VS Code" and before "This repository's .mcp.json", styled like the "VS Code" `h3`; its first `.g-code` block's bar label reads `sh` and its text is `npx -y @jplimack/styles-mcp --http --port 3100`; the second's label reads `.mcp.json` and contains `http://127.0.0.1:3100/mcp`; all text is readable against its background. At 375 px width the page has no horizontal scroll (long lines scroll inside the `pre`).
5. Gates: `make typecheck`, `make test`, `make gallery-build`, `make lint` (unsandboxed).
