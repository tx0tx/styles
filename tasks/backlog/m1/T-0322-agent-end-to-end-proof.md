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
- Reached through T-0306 and T-0307: T-0305's route `/docs/recipes/<slug>` and `RecipePage`, and T-0303's `packages/styles/src/recipes/recipes.meta.ts` registration, used only for the temporary AC2 view.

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
4. AC2 view (only after a run where every goal is `ok`): copy `dist/agent-check/dashboard.page.tsx` to `packages/styles/src/recipes/agent-dashboard.recipe.tsx` and append `{ slug: "agent-dashboard", title: "Agent dashboard", description: "Temporary T-0322 review copy." }` to `packages/styles/src/recipes/recipes.meta.ts`; run `make gallery`, open `http://localhost:5173/#/docs/recipes/agent-dashboard`, Preview tab, and switch the header's "Colour scheme" toggle between Light and Dark at Full width and Phone. Then delete the copied file, remove the entry, run `make generate`, and check that `make test FILTER=recipes` passes, so nothing of the review remains.
5. Record results in the task's `## Outcome record`; do not commit anything under `dist/`.
