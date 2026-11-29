---
id: T-0322
title: Prove an agent builds a valid page from MCP answers alone
kind: spike
state: draft
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: T-0033
implements: []
depends_on: [T-0321, T-0304, T-0306, T-0307, T-0314]
awaits: []
lanes: []
touches: []
reuses: [T-0321]
profile: ""
relates_to: [T-0323]
derived_from: "E-004 'Proven when'; the spike kept from the T-0033 draft"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
The owner knows, from a recorded run of `make agent-check`, whether an agent using only MCP answers produces pages that pass `styles_validate_usage` and compile.

## Out of scope
- Building the harness — T-0320 (verify) and T-0321 (runner).
- Running it on a schedule — T-0323.
- Fixing what the run finds — each defect becomes its own bug task, filed here but built elsewhere.

## Question
With recipes and the fixed published examples in place, does a headless Claude Code agent restricted to the `jplimack-styles` MCP server produce a dashboard, a settings page and a landing page that all pass `make agent-verify`?

## Time box
Two hours, including at most three full runs of `make agent-check`.

## What settles it
`dist/agent-check/report.json` from a run in which every goal is `ok`, with `mcpToolCalls > 0` for each goal: the answer is "yes, E-004 proven". If no run out of three has every goal `ok`, the answer is "no": each distinct problem in the three reports is filed as a bug task under E-004 (for example a missing prop description, an unclear recipe, a validator gap).

## Acceptance criteria
- AC1. Given the dependencies are done and the owner has confirmed the paid run, when `make agent-check` is run up to three times (stopping at the first run where every goal is `ok`), then this task file gains a section `## Outcome record` containing the final `report.json` (pasted in a `json` fence), the number of runs, and either the line `E-004 proven` or the list of bug task ids filed, one per distinct problem.
- AC2. Given the passing run's `dist/agent-check/dashboard.page.tsx`, when it is shown in the gallery at `#/docs/recipes/agent-dashboard` (Build notes 4, temporary, reverted afterwards), then the outcome record states, for light and for dark (the header's "Colour scheme" toggle), whether the Preview tab's page uses library components and tokens only (no hard-coded colours: no hex, `rgb(` or named colour in the file), whether any text is unreadable or invisible in that scheme, and whether the layout holds at Full width and Phone preview widths.

## Cases not decided here
None: a spike; what to do with each answer is stated in "What settles it", and the no-confirmation case in Build notes 1.

## Tests to write first
- AC1 — the run itself: after each `make agent-check`, `jq '[.goals[] | select(.ok and .mcpToolCalls > 0)] | length' dist/agent-check/report.json` must print `3`; before the dependencies are done it cannot (the target does not exist until T-0321, the recipe tools until T-0304).
- AC2 — a browser look recorded in prose, plus `grep -nE '#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(' dist/agent-check/dashboard.page.tsx` printing nothing; no automated test (visual quality is not mechanical).

## Provides
- The recorded answer to the Question, in this task's `## Outcome record`, and the bug tasks it files.
- When the answer is yes: `tasks/backlog/epics/E-004-*.md` gains a section `## Evidence` with the line `Proven by T-0322 on <YYYY-MM-DD>: run <n> of make agent-check, every goal ok.` (its `state` is not edited by hand).

## Relies on
- T-0321 — `make agent-check` and `dist/agent-check/report.json` holding `AgentReport { model: string; claudeVersion: string; ranAt: string; goals: GoalReport[] }` with `GoalReport { slug: string; goal: string; ok: boolean; problems: string[]; mcpToolCalls: number; costUsd: number; turns: number; durationMs: number }`; `dist/agent-check/<slug>.page.tsx` per goal.
- T-0304 — MCP tools `styles_list_recipes` (input `{}`) and `styles_get_recipe` (input `{ name: string }`), named in the agent's prompt.
- T-0306 — `packages/styles/src/recipes/dashboard.recipe.tsx` exporting `DashboardPage`; entry `{ slug: "dashboard", title: "Dashboard", description: "An app shell with sidebar navigation, four key figures and a table of recent orders." }` in `recipes.meta.ts`: the recipe matching the `dashboard` goal.
- T-0307 — `packages/styles/src/recipes/landing-page.recipe.tsx` exporting `LandingPage`; entry `{ slug: "landing-page", title: "Landing page", description: "A product page with a hero, three-column features, monthly or yearly pricing, questions and a closing call to action." }`: the recipe matching the `landing-page` goal. (The `settings` recipe comes from T-0303, reached through T-0304.)
- T-0314 — `make examples-check` and its guarantee that every published snippet imports every library name it uses, so an agent copying an example is not failed by the library's own bug.
- Reached through T-0306 and T-0307: T-0305's route `/docs/recipes/<slug>` and `RecipePage`, and T-0303's `packages/styles/src/recipes/recipes.meta.ts` registration, its recipe file convention (one `export function <PascalName>()` with no props, library names imported by relative path `../components/<slug>/<slug>.tsx` or `../hooks/<file>.ts`, only `react` and `lucide-react` as package imports, module-level `const` declarations between the imports and the function, no `"use client"`) and its AC2 generator errors, used only for the temporary AC2 view (Build notes 4).

## Contract
None: a spike.

## Measurement
- Cost: at most $6 per run (T-0321 defaults), three runs at most.
- Eval gate: None.

## Telemetry
None.

## Fixtures
None beyond T-0321's goals.

## Readiness
All Definition of Ready items hold.

## Build notes
1. The runs are paid and need network and the owner's Claude login. Ask the owner to confirm before the first run. Without confirmation, stop: add `## Outcome record` with the line `Not run: awaiting the owner's go-ahead for a paid run.` and report AC1 and AC2 as not run.
2. Run `make agent-check` unsandboxed. Read `report.json` after each run and keep a copy of each (`cp dist/agent-check/report.json dist/agent-check/report-<n>.json`) so the distinct problems of all runs can be listed.
3. A goal that fails only on a tsc diagnostic inside library code, or on a validator false positive, is a library bug: file it rather than rerun. A bug task uses the full task format (every section of this file), `kind: bug`, `part_of: E-004`, `state: draft`, Readiness `Filed by the T-0322 spike; not yet groomed.`, and the next free id from `ls tasks/backlog/*/`; `~/go/bin/charlotte-backlog check` must report nothing for the new id other than "draft, but Readiness says every item holds".
4. AC2 view (only after a run where every goal is `ok`). Run the AC2 `grep` on `dist/agent-check/dashboard.page.tsx` first, so it reads the agent's own file. Then:
   1. Copy `dist/agent-check/dashboard.page.tsx` to `packages/styles/src/recipes/agent-dashboard.recipe.tsx`. The agent wrote a page importing from `"@jplimack/styles"` (T-0321's prompt), and T-0303's generator rejects a file that does not follow the recipe convention (T-0303 Provides: exactly one `export function <PascalName>()` with no props, library names imported by relative path, only `react` and `lucide-react` as package imports, module-level `const`s between the imports and the function, no `"use client"`). Edit the copy, and only the copy, into that shape:
   2. The page component: whichever function the file exports as the page (`export default function X(`, `export function X(`, `export const X = () =>`, or `function X(` plus `export default X;`) becomes `export function AgentDashboard() {` with no parameters; delete any remaining `export default …;` line. Remove `export` from every other declaration in the file.
   3. Move every other `function` declaration, `type` and `interface` in the file below the closing brace of `AgentDashboard` (the generator copies everything from `export function AgentDashboard` to the end of the file, and keeps only `const` blocks from above it). Each module-level constant above the function must start its line with `const ` (rewrite `let` to `const`).
   4. Delete a `"use client";` line if there is one.
   5. Rewrite the library imports. For every name in an `import { … } from "@jplimack/styles…"` line (any `@jplimack/styles` specifier, including `/charts`), find its file with `grep -rlE "^export (function|const|interface|type) <Name>\b" packages/styles/src/components packages/styles/src/hooks` (it prints one path), and import the name from that path relative to `packages/styles/src/recipes/`: `../components/<slug>/<slug>.tsx` or `../hooks/<file>.ts`, one `import { … } from "…";` line per file, names sorted, lines sorted by path; keep `import type { … }` as `import type` with the same lookup. Delete the original `@jplimack/styles` lines.
   6. Imports from `react` and `lucide-react` stay as named imports. Rewrite a default or namespace import (`import React from "react";`, `import * as React from "react";`) to named imports of what the file uses (`React.useState` → `useState` from `import { useState } from "react";`), because the generator copies only `import { … } from "…";` lines.
   7. Append `{ slug: "agent-dashboard", title: "Agent dashboard", description: "Temporary T-0322 review copy." }` to `packages/styles/src/recipes/recipes.meta.ts`, then run `make generate`. It must exit 0 with a last line ending `, <n> recipes` that counts the new one. A failure prints one of T-0303's AC2 messages, which names the step above that was not applied; apply it and rerun `make generate`. Record in the Outcome record every edit steps 2–6 made, since they are differences from what the agent wrote.
   8. Run `make gallery`, open `http://localhost:5173/#/docs/recipes/agent-dashboard`, Preview tab, and switch the header's "Colour scheme" toggle between Light and Dark at Full width and Phone. Then delete the copied file, remove the entry, run `make generate`, and check that `make test FILTER=recipes` passes, so nothing of the review remains.
5. Record results in the task's `## Outcome record`; do not commit anything under `dist/`.
