---
id: T-0202
title: Run the visual comparison on every pull request
kind: chore
state: cancelled
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-002
decomposed_from: T-0012
implements: []
depends_on: [T-0201]
awaits: []
lanes: []
touches: [.github/workflows/ci.yml, Makefile]
reuses: [T-0200]
profile: ""
relates_to: []
derived_from: "T-0012 touches .github/workflows/ci.yml; ADR-0005: CI jobs run only make targets"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
A pull request that changes how any component looks fails CI until its baselines are updated, with the diff images attached to the run.

## Out of scope
- The spec, baselines and make targets: T-0200 and T-0201.
- A workflow that updates baselines automatically: baselines are updated deliberately with
  `make test-visual-update` and reviewed in the PR.

## Acceptance criteria
- AC1. Given a pull request with no visual change, when CI runs, then a job named
  `make test-visual` runs on `ubicloud-standard-2` and succeeds, using baselines produced on a Mac
  with `make test-visual-update` (this is the cross-machine determinism proof).
- AC2. Given a throwaway branch (never merged) where `badge.css`'s `background: var(--_tint);` is
  changed to `background: transparent;`, when
  CI runs, then the `make test-visual` job fails and the run has an artifact named `visual-diff`
  containing `test-results/visual/**/*-diff.png` and `playwright-report/index.html`. Positive control:
  AC1's run has no `visual-diff` artifact (it uploads only on failure).
- AC3. Given the Makefile, when it is read, then the `ci` target lists `test-visual` among its
  prerequisites, so `make ci` locally runs what CI runs.

## Cases not decided here
None: success, failure and the local aggregate are each a criterion; a Docker-less runner would fail
AC1 loudly, which is the right answer (Ubicloud standard runners provide Docker; unverified until AC1
runs).

## Tests to write first
- AC3 — `ci runs the visual comparison` — shell check `grep -E '^ci:.*test-visual' Makefile` — fails
  until the prerequisite is added.
- AC1 — the CI run on this task's PR branch: `gh run view <id> --json jobs --jq '.jobs[] | select(.name == "make test-visual") | .conclusion'`
  prints `success`, and `gh api repos/{owner}/{repo}/actions/runs/<id>/artifacts --jq '.artifacts[].name'`
  does not print `visual-diff` — fails before the work because no job named `make test-visual`
  exists (the `--jq` prints nothing).
- AC2 — the CI run on the throwaway branch: the same `gh run view` query prints `failure`, and the
  artifacts query prints a line `visual-diff`; `gh run download <id> -n visual-diff -D "$TMPDIR/visual-diff"`
  then `find "$TMPDIR/visual-diff" -name '*-diff.png' | wc -l` prints at least `1` and
  `ls "$TMPDIR/visual-diff/playwright-report/index.html"` succeeds — fails before the work because no
  upload step exists (no `visual-diff` artifact).

## Provides
- `.github/workflows/ci.yml` job `visual` (name `make test-visual`).
- `Makefile`: `test-visual` in the `ci` target's prerequisites (the last name when this task lands).

## Relies on
- T-0200 — `make test-visual` (Docker, `linux/amd64`, pinned image derived from the
  `@playwright/test` pin), run as the host user with the checkout mounted, writing diffs to
  `test-results/visual/` (`outputDir: "../../test-results/visual"`) and the HTML report to
  `playwright-report/` (T-0200 Build notes: config `outputDir` and `reporter`); the artifact paths
  here are those two folders.
- T-0201 — baselines for every component under `tools/visual/__screenshots__/`.

## Contract
None: CI configuration only.

## Measurement
- Job time: provisional, no evidence yet; `timeout-minutes: 30`. Record the first green run's
  duration in the report.
- Eval gate: None.

## Telemetry
None: CI logs and the artifact are the output.

## Fixtures
None: the baselines from T-0201.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Read `.github/workflows/ci.yml`. Every action SHA below is already used in that file; do not
   introduce other versions.
2. Append this job after the `gallery` job, indented under `jobs:` like the others:
   ```yaml
     visual:
       name: make test-visual
       runs-on: ubicloud-standard-2
       timeout-minutes: 30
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
         - run: make test-visual
         - if: failure()
           uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
           with:
             name: visual-diff
             path: |
               test-results/visual
               playwright-report
             retention-days: 14
   ```
3. Makefile: add ` test-visual` to the `ci:` prerequisites as the last name, directly before ` ## Run everything CI runs.`; leave every other name on that line as it is (other tasks add and rename names there in no fixed order). Do not anchor on `gallery-build`: T-0437 (which lands before this task, through T-0201 → T-0374) has already renamed it to `gallery-budget`.
4. Gates: `make lint` (actionlint and yamllint run through Trunk; unsandboxed). AC1 and AC2 need
   remote changes: pushing this branch with a PR, pushing a throwaway branch with a draft PR (CI runs
   on `pull_request`, not on branch pushes), and deleting that branch afterwards. Before the first
   push, ask the owner to confirm all three; without that confirmation stop after AC3 and `make lint`
   and report AC1 and AC2 as not run. With it: commit, push, open the PR with `gh pr create --draft`,
   check AC1 on its run. Then branch from it as `T-0202/visual-diff-probe`, make the AC2 badge change, push,
   `gh pr create --draft`, check AC2 on its run, then `gh pr close <number>` and
   `git push origin --delete T-0202/visual-diff-probe`.
5. Pitfalls: the job runs `gallery-build` again (the `gallery` job's artifact is not reused; keeping
   jobs independent is the existing convention). If AC1 fails only on CI with small diffs, the
   determinism guarantee is broken: do not regenerate baselines on CI; report the diff images.
   Commit as `ci: run the visual comparison on every pull request`.

## Cancelled
The owner dropped visual regression testing on 2026-11-30 ("dont worry about visual testing"). Local Docker could not hold the pinned Playwright image.
