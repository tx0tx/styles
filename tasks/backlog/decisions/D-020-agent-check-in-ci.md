---
id: D-020
title: Run the paid agent check on a schedule in CI?
type: decision
state: answered
answer: "A, weekly plus manual, capped at about $6 a run; the job skips itself when the ANTHROPIC_API_KEY repository secret is absent, so it costs nothing until the owner adds the secret. Ruled by the groomer under the owner's standing approval, 2026-11-29."
who: user
blocks: [T-0323]
---

## Question
Should `make agent-check` run weekly in GitHub Actions with a repository secret `ANTHROPIC_API_KEY` and a pinned Claude Code install?

## Options
- A. Weekly (Mondays 06:00 UTC) plus manual dispatch, capped at $2 per goal ($6 per run, about $25 a month at most), Claude Code pinned in `./bin` and updated by Renovate. Needs the owner to create the secret. Unblocks T-0323; regressions surface within a week.
- B. Local only: the owner runs `make agent-check` before releases. No secret, no recurring cost; regressions are found only when someone remembers. T-0323 is cancelled.
- C. On every pull request. Catches regressions before merge but costs per push and fails pull requests on agent non-determinism. T-0323 changes its trigger.

## Recommendation
A. E-004's outcome is a property that can regress silently whenever a prop, recipe or doc string changes; a weekly run bounds that at a known small cost, and the non-determinism of an agent run is tolerable on a schedule but not as a merge gate. T-0321's budget cap already limits a single run to $6.

## What it blocks
T-0323 directly. Nothing else: the harness (T-0320, T-0321) and the first recorded proof (T-0322) proceed regardless.
