---
id: T-0323
title: Run the agent check weekly in CI
kind: chore
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-004
decomposed_from: ""
implements: []
depends_on: [T-0321]
awaits: []
lanes: []
touches: [.github/workflows/agent-check.yml, Makefile]
reuses: [T-0321]
profile: ""
relates_to: [T-0322]
derived_from: "E-004: a repeatable agent check, not a one-off"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0321]
---

## Outcome
A regression in what agents can build from the MCP server shows up within a week as a failed scheduled CI run, with the report attached.

## Out of scope
- The runner — T-0321. Running on pull requests — rejected in D-020 (option C: cost and non-determinism).
- Creating the `ANTHROPIC_API_KEY` repository secret — the owner's action; until then the job skips itself (AC4).

## Acceptance criteria
- AC1. Given `.github/workflows/agent-check.yml`, then it is exactly the workflow in Build notes 5: triggers `schedule` (cron `0 6 * * 1`, Mondays 06:00 UTC) and `workflow_dispatch`, `permissions: contents: read`, `timeout-minutes: 45`, one guarded step running `make agent-check AGENT_FLAGS=--bare` with `ANTHROPIC_API_KEY` from `secrets.ANTHROPIC_API_KEY`, and an upload of `dist/agent-check/` as artifact `agent-check` with `if: always() && env.HAS_KEY == 'true'` (so a failed run still attaches its report).
- AC2. Given the Makefile, then Claude Code is installed into `$(LOCALBIN)` at the pinned version `2.1.332` through the existing `npm-install-tool` macro with a `# renovate: datasource=npm depName=@anthropic-ai/claude-code` annotation, and `agent-check` uses that binary by default (`CLAUDE ?= $(CLAUDE_BIN)`), so CI and local runs use the same version.
- AC3. Given the merged workflow and the `ANTHROPIC_API_KEY` secret set by the owner, when one `workflow_dispatch` run is started, then the run completes and its `agent-check` artifact contains `report.json`; the run's link is recorded in this task's `## Outcome record`.
- AC4. Given the repository has no `ANTHROPIC_API_KEY` secret, when the workflow runs, then the job succeeds without running `make agent-check`, and its log contains `agent check skipped because the ANTHROPIC_API_KEY secret is not set`. Positive control: with the secret set (AC3), the same job runs `make agent-check` and uploads the artifact.

## Cases not decided here
None: the schedule, budget and flags are fixed by D-020's answer (A); the secret's absence is AC4.

## Tests to write first
- AC1 — each of these exits 0, and each fails before the work because the file does not exist: `grep -qxF '    - cron: 0 6 * * 1' .github/workflows/agent-check.yml`, `grep -qxF '  workflow_dispatch:' …`, `grep -qxF '  contents: read' …`, `grep -qxF '    timeout-minutes: 45' …`, `grep -qxF '        run: make agent-check AGENT_FLAGS=--bare' …`, `grep -qxF '      - if: always() && env.HAS_KEY == '"'"'true'"'"'' …`; then `make lint` (actionlint, yamllint) reports nothing for the file.
- AC2 — `grep -qxF '# renovate: datasource=npm depName=@anthropic-ai/claude-code' Makefile` and `npm_config_cache="$TMPDIR/npm-cache" make agent-check DRY_RUN=1 | grep -qE '^[a-z-]+: "[^"]*/bin/claude-2\.1\.332" '` both exit 0 (run from the checkout's root without setting `CLAUDE`; the pattern holds whatever `LOCALBIN` is); the second fails before the work because each dry-run line's first argument is `"claude"` (T-0321's default), not the pinned path. The first grep fails before because the Makefile has no such line.
- AC3 — the dispatch run itself: `gh run view <id> --json conclusion -q .conclusion` prints `success` and `gh run download <id> -n agent-check -D "$TMPDIR/agent-check"` yields `report.json`.
- AC4 — `grep -qxF "      HAS_KEY: \${{ secrets.ANTHROPIC_API_KEY != '' }}" .github/workflows/agent-check.yml` and `grep -qxF '        run: echo "agent check skipped because the ANTHROPIC_API_KEY secret is not set"' …` exit 0 (fail before: no file); and, when the secret is absent at dispatch time, the run log (`gh run view <id> --log`) contains that message.

## Provides
- `.github/workflows/agent-check.yml` (Build notes 5).
- Makefile variables `CLAUDE_CODE_VERSION ?= 2.1.332` and `CLAUDE_BIN := $(LOCALBIN)/claude-$(CLAUDE_CODE_VERSION)`, the `$(CLAUDE_BIN)` install rule, `$(CLAUDE_BIN)` in `tools:`, and the default `CLAUDE ?= $(CLAUDE_BIN)` replacing T-0321's `CLAUDE ?= claude`.

## Relies on
- T-0321 — make target `agent-check` with variables `CLAUDE ?= claude`, `AGENT_FLAGS ?=`, `DRY_RUN ?=`; `dist/agent-check/report.json`; dry-run output of one line per goal, `<slug>: ` followed by the `JSON.stringify`-quoted command and arguments.
- D-020 — answered A: weekly plus manual, about $6 a run, the job skips itself while the `ANTHROPIC_API_KEY` repository secret is absent.
- Existing: `.github/workflows/ci.yml` (pinned action SHAs: `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`, `actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0`, `actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0`, `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2`, runner `ubicloud-standard-2`); the Makefile's `npm-install-tool` macro and `$(TRUNK)` rule as the pattern; `.trunk/configs/.yamllint.yaml` (`quoted-strings: required: only-when-needed`).

## Contract
None: CI only.

## Measurement
- Cost: at most $6 per weekly run (T-0321 defaults); nothing while the secret is absent.
- Eval gate: None.

## Telemetry
None: the uploaded report is the record.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
D-020 is answered A (2026-11-29), so this task is as written. Had the answer been B (local only) it would be cancelled; under C (every pull request) the trigger would become `pull_request`.
Pre-flighted 2026-11-29 against main after wave 4 (7cf2774) on a scratch copy. T-0321 left `CLAUDE ?= claude`, `AGENT_FLAGS ?=`, `DRY_RUN ?=` and `agent-check: build ## …` in the Makefile, and the dry run prints `<slug>: "<claude>" "-p" …` per goal (three goals). The `tools:` line is `tools: $(NODE) $(PNPM) $(TRUNK) ## …` and tool rules take `| $(NODE)`, so Build notes 4 now say so (the earlier text dropped `$(NODE)` and used `| $(LOCALBIN)`). `@anthropic-ai/claude-code@2.1.332` is npm `latest` with bin `claude`, and its `--help` lists `--bare`. With Build notes 4 and 5 applied verbatim: every AC1, AC2 and AC4 grep exits 0, `make help` shows the new `tools` text, the dry run (unsandboxed, npm cache in `$TMPDIR`) installed `bin/claude-2.1.332` and printed the pinned path for all three goals, and Trunk (actionlint, yamllint) reported nothing for the workflow or the Makefile. The live run (AC3, AC4's log) was not run.

## Build notes
1. Read `.github/workflows/ci.yml`, the Makefile's top tool pins (`PNPM_VERSION`, `TRUNK_LAUNCHER_VERSION`) and `Tools` section (`npm-install-tool`, the `$(TRUNK)` rule), and T-0321's `agent-check` target.
2. Version: `2.1.332`, the npm `latest` of `@anthropic-ai/claude-code` on 2026-11-29 (bin name `claude`); Renovate updates it afterwards.
3. The repository secret `ANTHROPIC_API_KEY` is created by the owner in GitHub settings; the workflow never echoes it.
4. Makefile:
   - After the line `TRUNK ?= $(LOCALBIN)/trunk-$(TRUNK_LAUNCHER_VERSION)` (it must be defined before the `agent-check` rule, whose prerequisite list is expanded when read):
     ```make
     # renovate: datasource=npm depName=@anthropic-ai/claude-code
     CLAUDE_CODE_VERSION ?= 2.1.332
     CLAUDE_BIN := $(LOCALBIN)/claude-$(CLAUDE_CODE_VERSION)
     ```
   - In the Tools section, after the two-line `$(TRUNK): | $(NODE)` rule and one blank line (the order-only prerequisite is `$(NODE)`, as for `$(PNPM)` and `$(TRUNK)`, because the macro runs the pinned `npm`):
     ```make
     $(CLAUDE_BIN): | $(NODE)
     	$(call npm-install-tool,$(CLAUDE_BIN),@anthropic-ai/claude-code,$(CLAUDE_CODE_VERSION),claude)
     ```
   - The `tools:` line becomes exactly `tools: $(NODE) $(PNPM) $(TRUNK) $(CLAUDE_BIN) ## Install all pinned tools (Node, pnpm, Trunk, Claude Code) into LOCALBIN.` (one name appended after `$(TRUNK)`, help text gains ", Claude Code"). No parallel task edits this line.
   - Replace T-0321's `CLAUDE ?= claude` with `CLAUDE ?= $(CLAUDE_BIN)` and change its rule line to `agent-check: build | $(CLAUDE_BIN) ## Have a Claude Code agent restricted to the MCP server build each goal (paid API).` (help text unchanged). Touch no other Makefile line: parallel tasks T-0306–T-0309 do not edit the Makefile, and nothing here moves the `.PHONY: fmt` anchor.
5. `.github/workflows/agent-check.yml`, exactly (unquoted scalars where yamllint's `only-when-needed` forbids quotes):
   ```yaml
   name: Agent check

   on:
     schedule:
       - cron: 0 6 * * 1
     workflow_dispatch:

   permissions:
     contents: read

   jobs:
     agent-check:
       name: make agent-check
       runs-on: ubicloud-standard-2
       timeout-minutes: 45
       env:
         HAS_KEY: ${{ secrets.ANTHROPIC_API_KEY != '' }}
       steps:
         - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
         - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
           with:
             node-version-file: .node-version
         - uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
           with:
             path: bin
             key: tools-${{ runner.os }}-${{ hashFiles('Makefile') }}
         - uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
           with:
             path: ~/.local/share/pnpm/store
             key: pnpm-${{ runner.os }}-${{ hashFiles('pnpm-lock.yaml') }}
             restore-keys: pnpm-${{ runner.os }}-
         - if: env.HAS_KEY == 'true'
           env:
             ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
           run: make agent-check AGENT_FLAGS=--bare
         - if: env.HAS_KEY != 'true'
           run: echo "agent check skipped because the ANTHROPIC_API_KEY secret is not set"
         - if: always() && env.HAS_KEY == 'true'
           uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
           with:
             name: agent-check
             path: dist/agent-check/
             retention-days: 14
   ```
   (`--bare` is in Claude Code 2.1.332's `--help`, checked 2026-11-29: it skips hooks and settings and authenticates with the API key.)
6. Gates: `make lint` (unsandboxed), the AC1 and AC4 file greps, and the AC2 greps with `npm_config_cache="$TMPDIR/npm-cache" make agent-check DRY_RUN=1` (unsandboxed: the first run installs the pinned Claude Code from npm into `bin/`, printing `installing @anthropic-ai/claude-code@2.1.332`; the npm cache is pointed at `$TMPDIR` because `~/.npm` is not writable here). `DRY_RUN=1` spends nothing; never run `make agent-check` without it (each goal is a paid API run).
7. The builder stops after step 6: no push, no merge, no `gh workflow run`. Report AC3 and the live half of AC4 as not run, handed to the lead. The lead, after merging to main and pushing, runs `gh workflow run agent-check.yml` once and records the run link in `## Outcome record`: if the `ANTHROPIC_API_KEY` secret is set (a paid run of about $6), it checks AC3; if not, it checks AC4's log message and leaves AC3 open until the owner adds the secret.

## Evidence
- Built by a Sonnet builder from this specification, commit 6a3ea6e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2470 passed. `make test-react18`: 2470 passed. `make pack-check`: pass. `make generate-check`: pass.
- `make examples-check`: 541 snippets, 0 errors. `make gallery-budget`: 909,463 / 920,000 JS. `make mcp-inspect`: stdio and http. `make test-consumers`: 3 built. `make test-e2e`: 11 passed.
- Not run: the live scheduled run (AC3), which needs the owner's `ANTHROPIC_API_KEY` secret and about $6 of API use.
