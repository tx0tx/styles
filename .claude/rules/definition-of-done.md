---
paths:
  - "tasks/**"
  - "internal/**"
  - "cmd/**"
  - "proto/**"
  - "migrations/**"
  - "web/**"
  - "rust/**"
  - "docs/features/**"
  - "Makefile"
  - ".github/**"
---

# Definition of Done

Work is not finished until it is Done. An item that does not apply is marked "None: <reason>", never
silently skipped. What starting requires is in `definition-of-ready.md`. A standard change does not
interrupt work already started: a task is checked against this file as it stands when it finishes.


Done is shown, not assumed. Each item is verified and the evidence is linked from the task.

**A task is moved to `done` only with an `## Evidence` section**, and `make backlog-check` rejects one
without it, as it rejects a task in progress whose dependencies are not done. **[checked]** Evidence has
one line per gate, each with the command run and its result, so it can be re-run:

| Gate | Command | Passing means |
|---|---|---|
| Generated code current | `make generate` | No diff afterwards |
| Lint | `make lint` | 0 issues, no new suppression |
| Tests | `make test` | All pass with the race detector; the new tests were seen to fail first |
| Build | `make build` | Succeeds |
| Benchmarks | `make bench PKG=...` | Within budget; before-and-after comparison recorded |
| Eval gate | the eval target, where it applies | No measure regressed |
| Backlog | `make backlog-check` and `make backlog-plan STRICT=1` | Nothing reported |

A gate that does not apply is listed as "None: <reason>". A gate with no command yet is a missing check:
add the task for it.

Evidence also carries the **outcome record**: actual time against the size, every question that had to be
asked, every change made to the specification after work started, and any defect found later that traces
to this task. This is the data grooming improves from; a task with none recorded taught nothing.

### Every task

**Behaviour**

- [ ] Every criterion has a test that was written first, seen to fail for the expected reason, and passes.
- [ ] Edge cases are tested: empty and nil input, boundaries, error paths, concurrent use, a clean miss.
- [ ] Storage behaviour is in the contract suite and passes against real Postgres.
- [ ] It provides everything its `Provides` section promises, and each dependant's `Relies on` is met.
- [ ] If it completes a milestone, the milestone's end-to-end outcome test passes.

**Quality gates**

- [ ] `make lint`, `make test`, and `make build` pass, with no skipped or dismissed failure.
- [ ] `make generate` produces no diff.
- [ ] `make backlog-check` passes.
- [ ] No lint suppression without a named linter and a reason.
- [ ] `.claude/rules/coding-practices.md` is followed: no duplicated logic, no dead code, no helper that
      re-implements an existing one, nothing changed beyond the task.
- [ ] Any automatic fix was reviewed before being accepted.

**Measurement**

- [ ] Hot paths have a benchmark, a recorded baseline, and a before-and-after comparison.
- [ ] Budgets in `docs/plan/06-performance.md` are met, including lean-profile memory. Provisional budgets
      are replaced by measured ones, or the measurement is recorded for whoever sets them.
- [ ] If the eval gate applies, it ran, and the before-and-after numbers are in the change description.
- [ ] A bug that affected results has a golden-set case.

**Observability**

- [ ] Traces, metrics, and logs are in place per `.claude/rules/observability.md`.
- [ ] From telemetry alone one can tell whether it is working, how fast, and why it returned what it did.
- [ ] No content, secrets, or cross-tenant data appear in telemetry.

**Correctness of the model**

- [ ] Invariants hold: one write path, immutable originals, anchors on every claim, exact rerank, no
      uncited generated text, a miss reported as a miss.
- [ ] Every result carries tier, score, citations, and a truncation flag where relevant.
- [ ] Everything is tenant-scoped, with tenant taken from identity; nothing reveals what the caller may not see.
- [ ] Anything autonomous is reversible, and the reversal is tested.

**Architecture**

- [ ] It introduces no new violation of an accepted ADR, or a waiver is recorded.
- [ ] An architectural decision made during the work is written up as a proposed ADR.
- [ ] A constraint it relies on is enforced by a check, or a task to add the check exists.

**Surfaces**

- [ ] The capability is reachable from every surface it belongs on, or the tasks that add the others are
      named and exist.
- [ ] UI and CLI follow `.claude/rules/ux.md`: loading, empty, error, and truncated states; no mock data;
      accessible.
- [ ] Tunable values are named configuration with defaults and evidence, validated at start-up.

**Security**

- [ ] No hardcoded secrets; input validated at the boundary; parameterized queries; explicit timeouts.
- [ ] Authorization is checked before results are assembled.

**Operations**

- [ ] A migration was applied to a populated fixture, and its lock and duration are noted.
- [ ] Whatever it creates is wired into the running service, or the task that wires it is named.
- [ ] Whatever it accumulates has an expiry or retention rule.

**Record**

- [ ] Evidence is linked from the task: commit, test run, benchmark and eval results.
- [ ] The task's state is updated, and `tasks/todo.md` where it tracks the milestone.
- [ ] Dependants whose `Relies on` changed because of what was actually built are re-checked.
- [ ] `CLAUDE.md` is updated if commands, layout, ports, or gotchas changed.
- [ ] A decision this task rested on is recorded with the data behind it.
- [ ] Any correction from the user is in `tasks/lessons.md`, and the rule, skill, or check that should have
      prevented it is fixed and logged in `tasks/improvements.md`.
- [ ] A skill used for the first time on real work is revised to match what happened.
- [ ] Nothing is left behind: no stray `TODO`, no temporary file, no background process, no running container.
- [ ] The change is committed with a conventional commit message. It is pushed only if asked.

### Also, by kind

**Library**: every caller that exists uses it, and no private copy remains anywhere.

**Spike**: the answer is written down with its evidence, and the tasks, decision, or ADR it was meant to
inform are updated. A spike that changes nothing was not finished.

**Contract**: generated code is current, the breaking-change check passes, and every caller compiles
against it.

**Chore**: the before-and-after output is in the change description.

**Bug**: the reproducing test fails without the fix and passes with it.

### Decisions

- [ ] The answer and who gave it are recorded in the decision file.
- [ ] Every task that awaited it is re-specified for the answer and re-checked for readiness.
- [ ] If the answer is architectural, an ADR records it.
- [ ] If the answer changes the plan, `docs/plan/` is updated by a person, or the wording is handed to them.

### Epics and milestones

- [ ] **It is shippable**, shown by running each of these, with tasks for them in the milestone from the
      start: installed from nothing by the documented steps; upgraded from the previous milestone with
      data in place; backed up and restored, with the restored data compared; run at the budgeted load for
      the budgeted time; restarted and killed mid-write without loss or duplication; every dependency
      failure (database, model endpoint, identity broker) injected and survived; a security review of
      every boundary; a runbook for each alert. "Feature complete" is not a milestone.
- [ ] Every task is done or cancelled with a reason.
- [ ] The outcome's proof points in `docs/plan/02-outcomes.md` are demonstrated.
- [ ] Every feature it implements is delivered, or what was deferred is recorded as a plan change.
- [ ] A retrospective has run (`charlotte-improve`).

## Reporting

When reporting work as done, go through this list and state what was verified and how. If an item was not
verified, say so plainly. "Done" with unverified items is "not done".
