---
id: T-0034
title: Lead the MCP docs with the portable .mcp.json for VS Code
kind: chore
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: ""
implements: []
depends_on: []
awaits: [D-006]
lanes: []
touches: [packages/mcp/src/guide.ts, packages/mcp/src/guide.test.ts]
reuses: []
profile: ""
relates_to: [T-0302]
derived_from: "D-006 answer A — lead with the portable .mcp.json, keep .vscode/mcp.json as the alternative"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: []
---

## Outcome
A VS Code user sees first the same `.mcp.json` that Claude Code reads, so one checked-in file connects both.

## Out of scope
- Cursor, Claude Desktop and the repository's own `.mcp.json` (`mcpRepoSection`) — unchanged.
- The HTTP mode section — T-0302.
- Changing the gallery page layout: `mcp-page.tsx` already renders every `mcpClientSections` entry, so no gallery edit is needed.

## Acceptance criteria
- AC1. Given `mcpClientSections`, when the `vscode` section's code blocks are listed, then there are exactly two; the first has filename `.mcp.json` and code `===` the code of the `.mcp.json` block of the `claude-code` section; the second has filename `.vscode/mcp.json` and its code parses to exactly `{ inputs: [{ type: "promptString", id: "github-token", description: "GitHub token with read:packages", password: true }], servers: { "jplimack-styles": { type: "stdio", command: "npx", args: ["-y", "@jplimack/styles-mcp"], env: { NODE_AUTH_TOKEN: "${input:github-token}" } } } }` (today's content). Positive control: on today's code the same test's first-block assertion sees filename `.vscode/mcp.json`, so the observer reads the real section.
- AC2. Given that shared `.mcp.json` code, when parsed, then it is `{ mcpServers: { "jplimack-styles": { type: "stdio", command: "npx", args: ["-y", "@jplimack/styles-mcp"], env: { NODE_AUTH_TOKEN: "${NODE_AUTH_TOKEN}" } } } }` and its code string contains neither `"inputs"`, nor `${input:`, nor `${env:` (the portable format supports none of them). Positive control: the same `includes` checks return `true` on the `.vscode/mcp.json` block of the `vscode` section (`"inputs"` and `${input:`) and on the `.cursor/mcp.json` block of the `cursor` section (`${env:`).
- AC3. Given the `vscode` section's prose blocks joined with `\n`, then the text contains `` `~/.copilot/mcp-config.json` ``, `` editor-managed `.vscode/mcp.json` `` and `secret storage`.

## Cases not decided here
None: the section is static data; AC1 covers both code blocks, AC2 the shared `.mcp.json` code, AC3 the prose.

## Tests to write first
- AC1 — "VS Code leads with the same .mcp.json as Claude Code" — `packages/mcp/src/guide.test.ts`, vitest project `mcp`, using the existing `files(blocks)` helper and the `clientSection`/`clientFile` helpers of Build notes 6 — asserts `files(vscode.blocks).map((b) => b.filename)` `toEqual([".mcp.json", ".vscode/mcp.json"])`, `clientFile("vscode", ".mcp.json")` `toBe(clientFile("claude-code", ".mcp.json"))`, and `JSON.parse(clientFile("vscode", ".vscode/mcp.json"))` `toEqual` the object in AC1 — fails until done because the filenames today are `[".vscode/mcp.json"]`.
- AC2 — "the portable file uses only braced environment references" — same file — with `const code = clientFile("claude-code", ".mcp.json");` asserts `JSON.parse(code)` `toEqual` the object in AC2, `code.includes('"inputs"')`, `code.includes("${input:")` and `code.includes("${env:")` are each `false`, and the positive-control calls `clientFile("vscode", ".vscode/mcp.json").includes('"inputs"')`, `clientFile("vscode", ".vscode/mcp.json").includes("${input:")` and `clientFile("cursor", ".cursor/mcp.json").includes("${env:")` are each `true` — fails because the Claude Code block has no `type` key today, so the parsed object does not equal the expected one.
- AC3 — "VS Code prose names the user-level portable file" — same file — asserts the joined prose `toContain` each of the three strings in AC3 — fails because the prose today mentions none of `~/.copilot/mcp-config.json`, `editor-managed \`.vscode/mcp.json\`` or `secret storage`.

## Provides
- `PORTABLE_MCP_JSON` (module-private `const` string in `guide.ts`) used by both the `claude-code` and `vscode` sections, so the two blocks cannot drift.

## Relies on
- D-006 — answered A.

## Contract
None: docs data. The Claude Code `.mcp.json` snippet gains `"type": "stdio"`, which Claude Code writes itself with `claude mcp add --transport stdio`.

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
D-006 is answered (A). Under B the docs would keep `.vscode/mcp.json` first and this task would be cancelled.

## Build notes
1. Read `packages/mcp/src/guide.ts` lines 584–736 and `guide.test.ts`.
2. Evidence for the format (VS Code MCP configuration reference, https://code.visualstudio.com/docs/agents/reference/mcp-configuration, read 2026-11-29): the portable workspace file is `.mcp.json` at the workspace root with top-level `mcpServers`; the user-level one is `~/.copilot/mcp-config.json` (or `$COPILOT_HOME/mcp-config.json`); variables are `${NAME}`; `inputs`, `${input:NAME}` and `envFile` are not supported there; `.vscode/mcp.json` (key `servers`) is the editor-managed format for the Local harness, which the page says is removed in February 2027.
3. Add directly below `MCP_AUTH_NOTE`/`mcpAuthSection` and above `mcpClientSections` (it must come after `MCP_RUN`, line 584): `const PORTABLE_MCP_JSON = JSON.stringify({ mcpServers: { [MCP_SERVER_NAME]: { type: "stdio", command: MCP_RUN[0], args: MCP_RUN.slice(1), env: { NODE_AUTH_TOKEN: "${NODE_AUTH_TOKEN}" } } } }, null, 2);` and use `code("json", PORTABLE_MCP_JSON, ".mcp.json")` in the `claude-code` section (replacing its inline JSON).
4. Rewrite the `vscode` section blocks to: prose "VS Code reads the same `.mcp.json` in the project root as Claude Code, so one checked-in file serves both. It takes the token from the environment VS Code was started in; for every project, put the same `mcpServers` entry in `~/.copilot/mcp-config.json`."; `code("json", PORTABLE_MCP_JSON, ".mcp.json")`; prose "If you would rather have VS Code ask for the token once and keep it in its secret storage, use the editor-managed `.vscode/mcp.json` instead. Its top-level key is `servers`, and its `inputs` entry is not understood by the portable file. VS Code documents this format as the one for its Local harness, due for removal in February 2027."; the existing `.vscode/mcp.json` code block unchanged. Keep `sources`.
5. Browser check: `make gallery`, open http://localhost:5173/#/docs/mcp, scroll to the `h3` "VS Code" inside "Connect your tool". In light and in dark: the first `.g-code` block's bar label reads `.mcp.json` and its text starts `{` then `"mcpServers"`; the second's label reads `.vscode/mcp.json`; both code texts are readable against their background. At 375 px width the page has no horizontal scroll (long lines scroll inside the `pre`).
6. Tests: add `mcpClientSections` to the `./guide.ts` import in `guide.test.ts` and look sections up with a helper that satisfies `noUncheckedIndexedAccess`: `function clientSection(id: string): GuideSection { const found = mcpClientSections.find((section) => section.id === id); if (!found) throw new Error(\`no ${id} section\`); return found; }` (import `type GuideSection` too), then `const vscode = clientSection("vscode");`. Code blocks are read through a second helper, never by indexing or an unguarded `find` (both give `T | undefined`, which does not compile under `noUncheckedIndexedAccess`): `function clientFile(sectionId: string, filename: string): string { const found = files(clientSection(sectionId).blocks).find((block) => block.filename === filename); if (!found) throw new Error(\`no ${filename} block in the ${sectionId} section\`); return found.code; }`. Prose text is `vscode.blocks.flatMap((block) => (block.kind === "prose" ? [block.text] : [])).join("\n")`.
7. Gates: `make typecheck`, `make test FILTER=guide`, `make test`, `make lint` (unsandboxed).

## Evidence
- Built by a Haiku builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
