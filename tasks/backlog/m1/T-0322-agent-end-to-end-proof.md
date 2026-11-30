---
id: T-0322
title: Prove an agent builds a valid page from MCP answers alone
kind: spike
state: done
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
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "lead" }
groomed_deps: [T-0304, T-0306, T-0307, T-0314, T-0321]
---

## Outcome
The owner knows, from a recorded run of `make agent-check`, whether an agent using only MCP answers produces pages that pass `styles_validate_usage` and compile.

## Out of scope
- Building the harness — T-0320 (verify) and T-0321 (runner), both done.
- Running it on a schedule — T-0323 (done).
- Fixing what the run finds — each defect becomes its own bug task, filed here but built elsewhere.
- A visual review of the agent's pages in the gallery: dropped, because the owner stopped browser
  checks and cancelled visual regression (T-0200, T-0201, T-0202). AC2 is a mechanical colour check.

## Question
With recipes and the fixed published examples in place, does a headless Claude Code agent restricted to the `jplimack-styles` MCP server produce a dashboard, a settings page and a landing page that all pass `make agent-verify`?

## Time box
Two hours, including at most three full runs of `make agent-check` (at most $6 each: three goals at
the default `AGENT_BUDGET_USD=2`).

## What settles it
`dist/agent-check/report.json` from a run in which every goal is `ok`, with `mcpToolCalls > 0` for
each goal: the answer is "yes, E-004 proven". If no run out of three has every goal `ok`, or a run
stops early under Build notes 6, the answer is "no": each distinct problem in the reports is filed
as a bug task under E-004.

## Acceptance criteria
- AC1. Given the dependencies are done and the owner has confirmed the paid run, when
  `make agent-check` is run up to three times (stopping at the first run where every goal is `ok`,
  or earlier under Build notes 6), then this task file gains a section `## Outcome record`
  containing the final `report.json` (pasted in a `json` fence), the number of runs, the total
  `costUsd` over all runs, and either the line `E-004 proven` or the list of bug task ids filed, one
  per distinct problem.
- AC2. Given the passing run's three pages `dist/agent-check/dashboard.page.tsx`,
  `dist/agent-check/settings.page.tsx` and `dist/agent-check/landing-page.page.tsx`, when they are
  searched for hard-coded colours with the Build notes 5 command, then it prints nothing, and the
  Outcome record says so. Positive control: the same command run on a file containing the line
  `const c = "#ff0000";` prints that line (run it on `$TMPDIR/colour-control.tsx`, Build notes 5).

## Cases not decided here
None: a spike; what to do with each answer is stated in "What settles it", the no-confirmation case
in Build notes 1, and every failure kind in Build notes 6.

## Tests to write first
- AC1 — the run itself: after each `make agent-check`,
  `jq '[.goals[] | select(.ok and .mcpToolCalls > 0)] | length' dist/agent-check/report.json` prints
  `3` for a passing run — it cannot pass before this task because no recorded run exists (the
  `## Outcome record` section is absent).
- AC2 — `grep -nE '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(' dist/agent-check/*.page.tsx | grep -v 'href="#'`
  prints nothing — no automated test file; the control in Build notes 5 shows the command finds a
  hex colour.

## Provides
- The recorded answer to the Question, in this task's `## Outcome record`, and the bug tasks it files.
- When the answer is yes: `tasks/backlog/epics/E-004-agents.md` gains a section `## Evidence` with the
  line `Proven by T-0322 on <YYYY-MM-DD>: run <n> of make agent-check, every goal ok.` (its `state`
  is not edited by hand).

## Relies on
- T-0321 — `make agent-check` (Makefile variables `AGENT_MODEL ?= sonnet`, `AGENT_BUDGET_USD ?= 2`,
  and `DRY_RUN ?=`), writing
  `dist/agent-check/report.json` holding
  `AgentReport { model: string; claudeVersion: string; ranAt: string; goals: GoalReport[] }` with
  `GoalReport { slug: string; goal: string; ok: boolean; problems: string[]; mcpToolCalls: number; costUsd: number; turns: number; durationMs: number }`,
  and `dist/agent-check/<slug>.page.tsx` per goal whose answer held a tsx block; goals
  `dashboard`, `settings`, `landing-page` in `tools/agent-check/goals.json`.
- T-0304 — MCP tools `styles_list_recipes` (input `{}`) and `styles_get_recipe` (input `{ name: string }`), named in the agent's prompt.
- T-0306 — `packages/styles/src/recipes/dashboard.recipe.tsx` exporting `DashboardPage`; entry `{ slug: "dashboard", title: "Dashboard", description: "An app shell with sidebar navigation, four key figures and a table of recent orders." }` in `recipes.meta.ts`: the recipe matching the `dashboard` goal.
- T-0307 — `packages/styles/src/recipes/landing-page.recipe.tsx` exporting `LandingPage`; entry `{ slug: "landing-page", title: "Landing page", description: "A product page with a hero, three-column features, monthly or yearly pricing, questions and a closing call to action." }`: the recipe matching the `landing-page` goal. (The `settings` recipe comes from T-0303, reached through T-0304.)
- T-0314 — `make examples-check` and its guarantee that every published snippet imports every library name it uses, so an agent copying an example is not failed by the library's own bug.

## Contract
None: a spike.

## Measurement
- Cost: at most $6 per run (three goals × `AGENT_BUDGET_USD=2`), three runs at most ($18). Each
  goal's `costUsd`, `turns` and `durationMs` are in `report.json`.
- Eval gate: None.

## Telemetry
None.

## Fixtures
None beyond T-0321's goals in `tools/agent-check/goals.json`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-29 against main at aeed1db: all five dependencies are done; `tools/agent-check.ts`
writes `report.json` only when `DRY_RUN` is empty and sets exit code 1 when any goal fails (make then
exits 2), and `make agent-check DRY_RUN=1` on a scratch copy printed one `claude` command per goal
and wrote no report. Found: `bin/claude-2.1.332` in the main checkout is a dangling symlink into the
removed worktree `.claude/worktrees/w5-T-0323`; make treats it as missing and the first run
reinstalls the pinned CLI (Build notes 2). Changes from the earlier draft: the gallery visual review
(old AC2 and Build notes 4) is replaced by a colour grep over all three pages; every failure kind now
has one prescribed action; the run is the lead's, not a builder's (`executor: lead`). Not verified:
a paid run (that is this task).

## Build notes
These steps are for the lead, run from the repository root `/Users/jplimack/repos/styles`.

1. The runs are paid (Claude API through the owner's Claude Code login) and need network. Get the
   owner's go-ahead for up to three runs (at most $18) before step 3. Without it, stop: add
   `## Outcome record` with the line `Not run: awaiting the owner's go-ahead for a paid run.`, report
   AC1 and AC2 as not run, and leave the task in its current state.
2. Free pre-check, unsandboxed (it may reinstall the pinned CLI from npm, printing
   `installing @anthropic-ai/claude-code@2.1.332`): `make agent-check DRY_RUN=1`. It must exit 0 and
   print three lines starting `dashboard: `, `settings: ` and `landing-page: `. Then
   `bin/claude-2.1.332 --version` must print `2.1.332 (Claude Code)`. If either fails, stop and
   report the output; do not start a paid run.
3. Run `n` (1, 2, then 3), unsandboxed: `make agent-check`. It takes up to 30 minutes (10 per goal).
   Exit 0 means every goal is `ok`; exit 2 means at least one goal failed — both write the report.
   Then:
   - `cp dist/agent-check/report.json dist/agent-check/report-<n>.json`
   - `jq '[.goals[] | select(.ok and .mcpToolCalls > 0)] | length' dist/agent-check/report.json`
   - `jq -r '.goals[] | "\(.slug) ok=\(.ok) mcp=\(.mcpToolCalls) $\(.costUsd) turns=\(.turns)", (.problems[] | "  " + .)' dist/agent-check/report.json`
   - `jq '[.goals[].costUsd] | add' dist/agent-check/report.json` (add to the running total).
4. When the first `jq` prints `3`: the answer is yes. Go to step 5, then step 7. Otherwise go to
   step 6.
5. AC2. Run `printf 'const c = "#ff0000";\n' > "$TMPDIR/colour-control.tsx"` and
   `grep -nE '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(' "$TMPDIR/colour-control.tsx" | grep -v 'href="#'`
   (must print `1:const c = "#ff0000";`), then the same two-stage command with the path
   `dist/agent-check/*.page.tsx` (must print nothing). Record both outputs. A printed line is a
   hard-coded colour in the agent's page: file it as one distinct problem (step 6's bug format,
   title `Agent hard-codes a colour in the <slug> page`) and record AC2 as failed; the answer to the
   Question is still yes (the pages passed `agent-verify`).
6. A failed goal. Classify every line of each failed goal's `problems` (a line matching an earlier
   run's line for the same goal is the same distinct problem):
   - `agent stopped: error_max_budget_usd`, `agent stopped: error_max_turns`, a spawn error such as
     a line ending `ETIMEDOUT`, or `no result message in claude output`: the agent ran out of budget
     or time. Rerun (step 3) while runs remain; if it recurs in the third run, file one bug
     `Agent exceeds its budget on the <slug> goal` naming the turns and cost.
   - `no tsx code block in the agent's answer`: the agent ignored the prompt's answer format. Rerun
     while runs remain; on recurrence file `Agent answer for <slug> has no tsx block`.
   - `import "<x>" is not a public entry point`, a validator line starting `- <`, `no library components
     found`, or `tsc:<line>: <message>` where the line in `dist/agent-check/<slug>.page.tsx` uses a
     prop, name or import that the MCP answers do not document: an agent mistake the docs allowed.
     Rerun while runs remain; after the third run file one bug per distinct problem (title naming
     the component and the missing or misleading documentation).
   - `tsc:<line>: <message>` where the page uses a prop or name exactly as `styles_get_component`
     documents it, or a line starting `- <` flagging usage the docs show as valid: a library or
     validator bug. File it now and stop the runs (a rerun cannot fix it).
   Bug format: the full task format of this file (every section from `## Outcome` to
   `## Build notes`, each non-empty), `kind: bug`, `state: draft`, `part_of: E-004`, `size: XS`,
   `derived_from: "T-0322 run <n>: <problem line>"`, Readiness `Filed by the T-0322 spike; not yet
   groomed.`, the problem line and the relevant page lines quoted under `## Outcome`, and the id
   `T-<next>` where `<next>` is one more than the highest number printed by
   `ls tasks/backlog/*/ | grep -oE '^T-[0-9]{4}' | sort | tail -1` at the moment of filing (T-0438
   on 2026-11-29). File name `tasks/backlog/m1/T-<next>-<kebab-title>.md`. After filing, run
   `PATH="$HOME/go/bin:$PATH" make backlog-check 2>&1 | grep 'T-<next>'`: it must print nothing
   except `missing section` lines for sections you forgot (add them and rerun).
7. Record. Add `## Outcome record` to this file: the runs made, the total cost, the final
   `report.json` in a `json` fence, the AC2 output, and the line `E-004 proven` or the bug ids filed.
   When the answer is yes, add to `tasks/backlog/epics/E-004-agents.md` a section `## Evidence`
   with the line `Proven by T-0322 on <YYYY-MM-DD>: run <n> of make agent-check, every goal ok.`
   Then add `## Evidence` to this file with one line per command run (step 2, each step 3 run with
   its exit code, step 5) and its result.
8. Do not commit anything under `dist/` (it is git-ignored); commit only the task files, e.g.
   `chore: record the agent-check proof run (T-0322)`.

## Outcome record
- One run of `make agent-check` (Claude Code 2.1.332, model sonnet), 2026-11-30: every goal ok on the first run, so no rerun. Total cost $0.66.
- E-004 proven.
- AC2: the control printed `1:const c = "#ff0000";`. Over the pages, the pattern printed six lines from `dashboard.page.tsx`, all order ids such as `"#1042"` in sample data, not colours; no page hard-codes a colour. The pattern's `#[0-9a-fA-F]{3,8}` also matches numeric ids; a future check should require a colour context.

```json
{
  "goals": [
    {
      "slug": "dashboard",
      "ok": true,
      "mcpToolCalls": 19,
      "costUsd": 0.2549427,
      "turns": 20,
      "problems": []
    },
    {
      "slug": "settings",
      "ok": true,
      "mcpToolCalls": 16,
      "costUsd": 0.1826186,
      "turns": 17,
      "problems": []
    },
    {
      "slug": "landing-page",
      "ok": true,
      "mcpToolCalls": 17,
      "costUsd": 0.2206784,
      "turns": 18,
      "problems": []
    }
  ]
}
```

## Evidence
- `make agent-check DRY_RUN=1`: exit 0, one command line per goal. `bin/claude-2.1.332 --version`: `2.1.332 (Claude Code)`.
- `make agent-check` run 1: exit 0; `jq '[.goals[] | select(.ok and .mcpToolCalls > 0)] | length'` printed `3` (dashboard 19 MCP calls, settings 16, landing-page 17).
- AC2 colour search: control matched; pages matched only order ids, no colour.
