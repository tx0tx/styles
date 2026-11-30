---
id: T-0321
title: Run a coding agent restricted to the MCP server with make agent-check
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0033
implements: []
depends_on: [T-0313, T-0320]
awaits: []
lanes: []
touches: [tools/agent-check.ts, tools/agent-check.test.ts, tools/agent-check/goals.json, Makefile]
reuses: [T-0320]
profile: ""
relates_to: [T-0322, T-0323]
derived_from: "T-0033 draft — make the proof a repeatable scripted check, not a one-off"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0313, T-0320]
---

## Outcome
The owner can rerun the E-004 proof at any time with `make agent-check`, which has a headless Claude Code agent with no tools but the styles MCP server write one page per goal and verifies each page.

## Out of scope
- Running it in CI — T-0323 (D-020 answered A).
- Judging visual quality of the agent's page — not mechanical; the spike T-0322 records a look at one page.
- Agents other than Claude Code.
- Making the goals pass — T-0322 runs the proof once recipes (T-0304, T-0306, T-0307) and icons (T-0310) exist; until then the prompt names `styles_list_recipes`, which the server does not have yet, and pages importing `lucide-react` fail tsc.

## Acceptance criteria
- AC1. Given a goal, when the runner builds the `claude` invocation, then `claudeArgs(prompt, configPath, settings)` returns exactly the argument array in Build notes 3 (no built-in tools, only the `jplimack-styles` server from the generated MCP config, MCP tools pre-approved, a spending cap), and the process runs with `cwd` set to a freshly emptied `dist/agent-check/work/<slug>/`.
- AC2. Given the agent's final `result` text, when it holds one or more `tsx` code fences, then `lastTsxBlock` returns the body of the last one, which is written to `dist/agent-check/<slug>.page.tsx` and passed to `verifyPage`; when it holds none, `lastTsxBlock` returns `undefined` and that goal fails with the problem `no tsx code block in the agent's answer`.
- AC3. Given the stream-json output of one goal, when `parseStream(stdout)` reads it, then it returns `{ result, isError, subtype, costUsd, turns, durationMs, mcpToolCalls }` taken from the `type: "result"` line, with `mcpToolCalls` counting only `tool_use` blocks whose `name` starts with `mcp__jplimack-styles__`; after all goals, `dist/agent-check/report.json` holds `AgentReport` (Provides), one summary line per goal is printed, and the process exits 0 only when every goal is `ok`.
- AC4. Given `make agent-check DRY_RUN=1 CLAUDE=/nonexistent/claude`, when it runs, then it prints one command line per goal containing `"--strict-mcp-config"`, writes `dist/agent-check/mcp.json`, starts no process and exits 0. Positive control: the same command without `DRY_RUN=1` tries to start `/nonexistent/claude`; the runner exits 1, so make's last line ends `agent-check] Error 1` (make 3.81 prints `make: *** [agent-check] Error 1`) and make exits 2; and `report.json`'s first goal has `ok: false` with a problem containing `ENOENT`.

## Cases not decided here
- `claude` not installed or not logged in — that goal fails with the spawn error or the CLI's error result; the report records it, the runner exits 1 and `make agent-check` exits 2 (AC4's positive control covers the not-installed form).
- Agent exceeds the budget — Claude Code stops and returns an error result; that goal fails with the problem `agent stopped: <subtype>`; recorded.
- `result` text with an unclosed `tsx` fence — treated as no fence (the regex needs a closing fence).
- Non-determinism: a single failed goal is a real failure of the proof; reruns are the owner's call (T-0322 records how many runs it took).

## Tests to write first
All unit tests live in `tools/agent-check.test.ts` (vitest project `tools`, `include: ["tools/*.test.ts"]`, owned by T-0006 and reached through T-0313), inside `describe("agent-check")`, importing `describe`, `expect`, `it` from `"vitest"` and `claudeArgs`, `lastTsxBlock`, `parseStream` from `"./agent-check.ts"`. They fail until implemented because `./agent-check.ts` does not exist.
- AC1 — "builds the restricted claude argument list" — `expect(claudeArgs("Build it", "/tmp/mcp.json", { model: "sonnet", budgetUsd: "2", extraFlags: "--bare" })).toEqual(["-p", "Build it", "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--strict-mcp-config", "--mcp-config", "/tmp/mcp.json", "--tools", "", "--allowedTools", "mcp__jplimack-styles", "--setting-sources", "", "--max-budget-usd", "2", "--model", "sonnet", "--bare"])`; a second assertion with `extraFlags: ""` expects the same array without `"--bare"`.
- AC2 — "extracts the last tsx fence" — `expect(lastTsxBlock("a\n```tsx\nfirst\n```\nb\n```tsx\nsecond\n```\n")).toBe("second\n")`; `expect(lastTsxBlock("```ts\nx\n```\n")).toBeUndefined()`; `expect(lastTsxBlock("")).toBeUndefined()`.
- AC3 — "reads cost, turns and MCP calls from stream-json" — `expect(parseStream(STREAM)).toEqual(...)`: `parseStream` of the three canned lines in Fixtures equals `{ result: "done", isError: false, subtype: "success", costUsd: 0.42, turns: 7, durationMs: 81000, mcpToolCalls: 1 }` (the canned assistant message has one `mcp__jplimack-styles__styles_get_component` block and one `Read` block, so a count of 2 means the name filter is missing).
- AC4 — a shell check, not a vitest test: `make agent-check DRY_RUN=1 CLAUDE=/nonexistent/claude` exits 0, its output contains `"--strict-mcp-config"` three times (one per goal) and `test -f dist/agent-check/mcp.json` succeeds; then `make agent-check CLAUDE=/nonexistent/claude` exits 2 (GNU make exits 2 when a recipe fails; the runner's own status 1 shows in make's last line, which the check asserts ends with `agent-check] Error 1`) and `jq -r '.goals[0].problems[0]' dist/agent-check/report.json` contains `ENOENT`. Fails before the work because the target does not exist.

## Provides
- `tools/agent-check.ts` (importing it has no side effects):
  - `export function lastTsxBlock(text: string): string | undefined`
  - `export function agentPrompt(goal: string): string`
  - `export interface AgentSettings { model: string; budgetUsd: string; extraFlags: string }`
  - `export function claudeArgs(prompt: string, configPath: string, settings: AgentSettings): string[]`
  - `export interface StreamSummary { result: string; isError: boolean; subtype: string; costUsd: number; turns: number; durationMs: number; mcpToolCalls: number }`
  - `export function parseStream(stdout: string): StreamSummary`
  - `export interface GoalReport { slug: string; goal: string; ok: boolean; problems: string[]; mcpToolCalls: number; costUsd: number; turns: number; durationMs: number }`
  - `export interface AgentReport { model: string; claudeVersion: string; ranAt: string; goals: GoalReport[] }`
- `tools/agent-check/goals.json`: three `{ "slug": string, "goal": string }` entries (Build notes 2).
- Make target `agent-check` (depends on `build`) with variables `CLAUDE ?= claude`, `AGENT_MODEL ?= sonnet`, `AGENT_BUDGET_USD ?= 2`, `AGENT_FLAGS ?=` (extra flags, e.g. `--bare` where `ANTHROPIC_API_KEY` is set), `DRY_RUN ?=`. Not part of `make ci` (it calls a paid API).
- `dist/agent-check/report.json` holding one `AgentReport` (AC3), read by T-0322 and T-0323; `dist/agent-check/<slug>.page.tsx` per goal that answered with a fence.
- Dry-run output: one line per goal, `<slug>: ` followed by the command and its arguments, each `JSON.stringify`-quoted and joined by spaces (AC4), read by T-0323.

## Relies on
- T-0320 — `export async function verifyPage(file: string): Promise<VerifyResult>` with `export interface VerifyResult { file: string; ok: boolean; checked: string[]; problems: string[] }` from `tools/agent-verify.ts`, importable without running its CLI.
- T-0313 — the vitest project `tools` (`include: ["tools/*.test.ts"]`) that runs `tools/agent-check.test.ts`; T-0006 owns it, and this task reaches it through T-0313 (which depends on T-0006).
- Existing: `ROOT` from `tools/lib.ts`; `packages/mcp/dist/bin.js` from `make build`.
- External: Claude Code CLI on PATH; flags verified on 2026-11-29 with `claude --help` (version 2.1.332): `-p`, `--output-format stream-json`, `--verbose`, `--mcp-config`, `--strict-mcp-config`, `--tools ""`, `--allowedTools`, `--max-budget-usd`, `--model`, `--no-session-persistence`, `--setting-sources`, `--bare`.

## Contract
None: build tooling. New make target `agent-check`.

## Measurement
- Cost: at most `AGENT_BUDGET_USD` (default 2) per goal, three goals → at most $6 per run. Duration provisional: no evidence yet.
- Eval gate: None (this is the end-to-end proof, not a ranked eval).

## Telemetry
None: the report file is the record.

## Fixtures
- `tools/agent-check/goals.json` (Build notes 2).
- Canned stream-json for the AC3 test, three lines (a `const STREAM = [...].join("\n")` of `JSON.stringify` calls in the test):
  1. `{ type: "system", subtype: "init" }`
  2. `{ type: "assistant", message: { content: [{ type: "tool_use", name: "mcp__jplimack-styles__styles_get_component", input: { name: "Button" } }, { type: "tool_use", name: "Read", input: {} }] } }`
  3. `{ type: "result", subtype: "success", is_error: false, result: "done", total_cost_usd: 0.42, num_turns: 7, duration_ms: 81000 }`

## Readiness
All Definition of Ready items hold.

## Readiness notes
- Exemplar: T-0320 (`tools/agent-verify.ts`: an importable module with a CLI guard, plus a make target in `##@ Quality`).
- Pre-flighted 2026-11-29 against the code after wave 3: `verifyPage` and `VerifyResult` are exported from `tools/agent-verify.ts` exactly as Relies on states; the vitest `tools` project exists; `agent-verify-check` is the last recipe before `.PHONY: fmt` in `##@ Quality`; `claude --help` (2.1.332) lists every flag in Relies on. Build notes 3–7 applied to a scratch copy typecheck under `tools/tsconfig.json`, pass `biome lint`, AC1–AC3 pass in vitest `tools`, and AC4 behaves as stated (dry run exits 0 with three `"--strict-mcp-config"`; the real run with `/nonexistent/claude` exits 2, last line `make: *** [agent-check] Error 1`, first problem `spawnSync /nonexistent/claude ENOENT`). The paid run was not tried.
- `styles_list_recipes` does not exist yet (T-0304); that only makes real goals fail, which Out of scope accepts.

## Build notes
1. Read T-0320's `tools/agent-verify.ts` (its CLI guard is the pattern), `tools/lib.ts` (`ROOT`). The flags under Relies on were confirmed against `claude --help` 2.1.332; use them as written.
2. `goals.json`, exactly:
   ```json
   [
     { "slug": "dashboard", "goal": "An analytics dashboard for an online shop: sidebar navigation, four key figures for this month, and a table of the latest orders with their status." },
     { "slug": "settings", "goal": "A team settings page: profile fields, email notification switches, and a danger zone to delete the team with a confirmation." },
     { "slug": "landing-page", "goal": "A landing page for a note-taking app: hero, six features with icons, three pricing plans, four questions and answers, and a footer." }
   ]
   ```
3. `agentPrompt` and `claudeArgs`, exactly (one template literal, so Biome's `useTemplate` has nothing to report):
   ```ts
   export function agentPrompt(goal: string): string {
     return `${goal}\n\nUse only the jplimack-styles MCP tools to learn the library: start with styles_list_recipes and styles_get_setup_guide, read every component you use with styles_get_component, and run styles_validate_usage on your page until it reports no problems. Reply with the finished page as one \`\`\`tsx code block containing a complete file that exports the page component. Import only from "@jplimack/styles", "react" and "lucide-react".`;
   }

   export function claudeArgs(prompt: string, configPath: string, settings: AgentSettings): string[] {
     return ["-p", prompt, "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--strict-mcp-config", "--mcp-config", configPath, "--tools", "", "--allowedTools", "mcp__jplimack-styles", "--setting-sources", "", "--max-budget-usd", settings.budgetUsd, "--model", settings.model, ...settings.extraFlags.split(" ").filter(Boolean)];
   }
   ```
4. `lastTsxBlock`: `const blocks = [...text.matchAll(/```tsx\n([\s\S]*?)```/g)]; return blocks.at(-1)?.[1];`
5. `parseStream`: split on `"\n"`, skip empty lines, `JSON.parse` each as `Record<string, unknown>`. For `type === "assistant"`, count entries of `message.content` (narrow with `Array.isArray`) whose `type === "tool_use"` and whose `name` is a string starting with `mcp__jplimack-styles__`. From the last `type === "result"` line read `result` (default `""`), `is_error`, `subtype`, `total_cost_usd`, `num_turns`, `duration_ms` (numbers default to `0`). `is_error` is `true` only when the field is the boolean `true`; `result` and `subtype` default to `""` when not strings. No result line → throw `new Error("no result message in claude output")`.
6. Runner (the CLI guard of T-0320 Build notes 3: `const entry = process.argv[1]; if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) { … }`):
   - Imports: `spawnSync` from `node:child_process`; `mkdirSync`, `readFileSync`, `rmSync`, `writeFileSync` from `node:fs`; `join` from `node:path`; `pathToFileURL` from `node:url`; `verifyPage` from `./agent-verify.ts`; `ROOT` from `./lib.ts`.
   - Settings from `process.env` with the Makefile defaults as fallbacks: `const claude = process.env.CLAUDE || "claude";`, `const settings: AgentSettings = { model: process.env.AGENT_MODEL || "sonnet", budgetUsd: process.env.AGENT_BUDGET_USD || "2", extraFlags: process.env.AGENT_FLAGS ?? "" };`, `const dryRun = (process.env.DRY_RUN ?? "") !== "";`.
   - `const OUT = join(ROOT, "dist/agent-check")`; `mkdirSync(OUT, { recursive: true })`; write `join(OUT, "mcp.json")` with `{ "mcpServers": { "jplimack-styles": { "type": "stdio", "command": process.execPath, "args": [join(ROOT, "packages/mcp/dist/bin.js")] } } }` (the local build, so the check tests this checkout).
   - Read the goals with `JSON.parse(readFileSync(join(ROOT, "tools/agent-check/goals.json"), "utf8")) as Array<{ slug: string; goal: string }>`. Per goal: `const work = join(OUT, "work", slug); rmSync(work, { recursive: true, force: true }); mkdirSync(work, { recursive: true }); const args = claudeArgs(agentPrompt(goal), join(OUT, "mcp.json"), settings);`. Dry run: print `${slug}: ${[claude, ...args].map((a) => JSON.stringify(a)).join(" ")}` and `continue`.
   - Otherwise start from `const problems: string[] = []; let summary: StreamSummary = { result: "", isError: false, subtype: "", costUsd: 0, turns: 0, durationMs: 0, mcpToolCalls: 0 };` and run `const run = spawnSync(claude, args, { cwd: work, encoding: "utf8", timeout: AGENT_TIMEOUT_MS, maxBuffer: MAX_OUTPUT_BYTES });` with module constants `const AGENT_TIMEOUT_MS = 600_000;` and `const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;`. If `run.error` → `problems.push(run.error.message)`. Else, inside `try { … } catch (error) { problems.push(error instanceof Error ? error.message : String(error)); }`: `summary = parseStream(run.stdout)`; `summary.isError` → problem `agent stopped: ${summary.subtype}`; else `const page = lastTsxBlock(summary.result)`: `undefined` → problem `no tsx code block in the agent's answer`; else `const file = join(OUT, \`${slug}.page.tsx\`); writeFileSync(file, page); problems.push(...(await verifyPage(file)).problems);`. Then `const ok = problems.length === 0;` and push `{ slug, goal, ok, problems, mcpToolCalls: summary.mcpToolCalls, costUsd: summary.costUsd, turns: summary.turns, durationMs: summary.durationMs }` onto `goals: GoalReport[]`.
   - Print per goal `${slug}: ${ok ? "ok" : "failed"} (${summary.mcpToolCalls} MCP calls, $${summary.costUsd.toFixed(2)}, ${summary.turns} turns)`, then each problem indented by two spaces.
   - Not a dry run: `claudeVersion` = trimmed stdout of `spawnSync(claude, ["--version"], { encoding: "utf8" })`, or `unavailable: <error message>` when it has `error`; write `join(OUT, "report.json")` as `JSON.stringify(report, null, 2)` where `const report: AgentReport = { model: settings.model, claudeVersion, ranAt: new Date().toISOString(), goals };`; `process.exitCode = 1` unless every goal is `ok`. Dry run: exit 0, no report.
7. Makefile, in `##@ Quality`, between the `agent-verify-check` recipe (`$(NODE) tools/agent-verify-check.ts`) and `.PHONY: fmt`, with one blank line before and after:
   ```make
   CLAUDE ?= claude
   AGENT_MODEL ?= sonnet
   AGENT_BUDGET_USD ?= 2
   AGENT_FLAGS ?=
   DRY_RUN ?=

   .PHONY: agent-check
   agent-check: build ## Have a Claude Code agent restricted to the MCP server build each goal (paid API).
   	CLAUDE="$(CLAUDE)" AGENT_MODEL="$(AGENT_MODEL)" AGENT_BUDGET_USD="$(AGENT_BUDGET_USD)" AGENT_FLAGS="$(AGENT_FLAGS)" DRY_RUN="$(DRY_RUN)" $(NODE) tools/agent-check.ts
   ```
8. Gates: `make typecheck`, `make test FILTER=agent-check`, AC4's two commands, `make lint` (unsandboxed). Do not run the paid `make agent-check` against the real `claude`: it spends API money and needs the owner's login, and T-0322 runs it once recipes and icons exist. Report the real run as not run.

## Evidence
- Built by a Sonnet builder from this specification, commit b6dbf17, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2414 passed. `make test-react18`: 2414 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make mcp-inspect`: 12 tools over stdio and http. `make examples-check`: 537 snippets, 0 errors. `make gallery-budget`: within budget. `make test-e2e`: 5 passed. `make test-consumers`: 3 built.
- Browser checks were not run: the owner asked to stop browser testing.
