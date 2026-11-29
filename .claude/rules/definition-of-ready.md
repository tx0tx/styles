---
paths:
  - "tasks/**"
  - "docs/features/**"
---

# Definition of Ready

Work does not start until it is Ready. An item that does not apply is marked "None: <reason>", never
silently skipped. What finishing means is in `definition-of-done.md`.

Items marked **[checked]** are enforced by `make backlog-check` or `make backlog-plan`; the rest need
judgement. Where an item can be checked mechanically it should be: propose the check through
`.claude/rules/self-improvement.md`.

## Ready is tied to the standard it was judged by

The **grooming standard** is this file plus the skills that apply it, listed in `tasks/backlog/STANDARD`.
`make backlog-standard` prints its hash.

- When grooming marks a task ready, it stamps the task with that hash (`groomed_with`).
- A ready task whose stamp differs from the current hash is **stale**: it does not count as ready, is not
  startable, and is reported by `make backlog-check`. **[checked]**
- So **any change to this file or those skills sends every ready task back through grooming.** That is
  deliberate: a task is only ready by the rules it was checked against.
- Re-grooming a stale task means re-checking it against the current standard. If it still passes
  unchanged, it is re-stamped; if not, it is fixed or decomposed first. Never re-stamp without re-checking.
- Tasks that are `in_progress` or later are not made stale; a standard change does not interrupt work
  already started. They are checked against the Definition of Done as it stands when they finish.
- Because every edit here has that cost, batch changes to the standard, and prefer adding a check to
  `internal/backlog` (which changes the standard once, through its check version) over rewording.

## What the machine decides, and what it does not

Three commands decide everything that can be decided without judgement. A task is not ready, and a pass is
not finished, while any of them reports something:

| Command | Decides |
|---|---|
| `make backlog-check` | The format of every file, state transitions the graph does not support, stale stamps |
| `make backlog-plan STRICT=1` | Agreement **between** tasks: every dependency has a stated reason, everything relied on is a dependency, every name relied on is mentioned by the task it is attributed to, and no two tasks provide the same name |
| The exemplar's tests (`make test`) | That the interfaces tasks name exist with the stated signatures, once the walking skeleton is built (`.claude/rules/exemplars.md`) |

What is left to judgement is whether the behaviour described is the right behaviour. That is audited by
sample (see "Proving readiness"), not assumed.

## What these are not

- **Ready is not startable.** Ready means the task is well defined. A ready task may still wait on another
  task. Only an open human decision that changes its specification keeps a task from being ready.
- **A draft dependency is not a reason to be draft.** Readiness is about this task. What matters is whether
  the dependency states that it provides what this task relies on (see "Relies on").
- **A missing budget is not a reason to be draft.** State a figure marked "provisional: no evidence yet"
  and raise it in a decision that blocks nothing.
- **A human question is never a free-standing note.** It is a decision file, and the task awaits it.

## The checklist

### Every task

**Identity and purpose**

- [ ] **It maps to the plan.** It names its feature numbers, or says what it was derived from. It is not on
      the declined list. **[checked]**
- [ ] **One outcome.** One sentence, no "and": what a user, agent, or service can do afterwards that it
      could not before.
- [ ] **It is atomic.** It passes the atomicity test in `charlotte-groom`'s `references/decompose.md`. Size is XS or S;
      size M carries a `Why this is not split` section. A title that joins outcomes with commas or "and", or more than eight direct dependencies on a task sized
      XS or S, is reported as too wide. **[checked: size, criteria count, M reason, width]**
- [ ] **Out of scope is stated.** What a reader might assume is included and is not, with the task that
      does cover it. **[checked: section present]**

**Acceptance and tests**

- [ ] **Criteria are testable.** Numbered, each one "given, when, then" with one observable result. They
      cover the behaviour, its failure paths, boundaries (empty, nil, maximum), concurrency where relevant,
      tenant and scope isolation where data is stored or read, and the case where the right answer is a
      clean miss. "Works correctly", "handles errors", and "is fast" are not criteria. **[checked: numbered]**
- [ ] **An absence has a positive control.** A criterion that says something does not happen ("is not
      called", "nothing is written", "unchanged", "never") adds `Positive control:` naming how the same
      test, with the same observer, sees the thing when it does happen. Without it the test passes on code
      that does nothing. The control makes the code under test produce the thing, or makes that code able
      to reach the observer; a control in which the test itself produces the event proves only that the
      observer works. **[checked: `make backlog-plan`, presence only]**
- [ ] **A query-plan criterion states its fixture size**, since a plan depends on it. **[checked]**
- [ ] **Undecided cases are named.** A section `Cases not decided here` lists, for each input, the empty,
      absent, repeated, and boundary forms that no criterion of this task covers, each with the task that
      decides it; or "None: <why every form is covered>". A rule the result depends on is never left
      implicit. **[checked for size S tasks that build behaviour: section present]**
- [ ] **Every guarantee in `Provides` is tested**: a line that says always, never, exactly once,
      idempotent, or atomic cites the criterion that proves it, as `(AC2)`. **[checked]**
- [ ] **A count, flag, or cursor is safe at the boundary.** A task that returns one and also filters by
      what the caller may see has a criterion comparing hidden data with data that does not exist, at the
      limit. **[checked]**
- [ ] **Nothing it needs is unowned.** No section says that some work "has no owner yet": the task for it
      exists and is named. **[checked]**
- [ ] **Tests are planned first.** Every criterion has a named test saying where it lives and why it fails
      before implementation; every test names a criterion. Storage behaviour goes in the contract suite.
      **[checked]**
- [ ] **The first test is obvious.** A reader can tell which test to write first.
- [ ] **A cheaper model could build it.** Nothing is left to design: files, names, signatures, steps, and
      the check that it is finished are written down (`.claude/rules/delegation.md`). The readiness audit
      asks exactly this, read on the top tier, which finds more than a cheap reader does.

**Fit with everything else**

- [ ] **Invariants hold, during and after.** It can be built without breaking `.claude/rules/invariants.md`
      or the truth model, and merging it alone leaves the system satisfying them. A task that only becomes
      valid once a later task lands is not ready: reorder or merge.
- [ ] **Governing decisions are known.** Architecture decision records that govern what it touches are
      listed and its approach agrees with them. If it would make an architectural decision, that is
      proposed as an ADR first.
- [ ] **Nothing leaks.** Counts, flags, cursors, errors, and telemetry it produces reveal nothing a caller
      may not see, and no tenant's data leaves that tenant.
- [ ] **The contract is written.** API, schema, event, and ontology changes are spelled out, or "None".
- [ ] **Provides is stated.** What other tasks may rely on from this one: functions, types, tables,
      events, RPCs, fixtures, guarantees. **[checked: section present]**
- [ ] **A setting names its consumer**: the constructor parameter or configuration field through which
      the code that uses it receives it.
- [ ] **Relies on is stated and satisfied.** For each dependency, the specific thing this task needs from
      it, and that dependency's `Provides` or criteria include it. If it does not, that is a gap to fix in
      the dependency, not an assumption to carry.
- [ ] **Names are exact.** Every line of `Provides` names its thing in backticks: a function as its full
      signature with typed parameters and results, package-qualified; a type with its fields or methods; a
      constant with its value. Every `Relies on` line names what it uses the same way, copied from the
      provider. Prose such as "a parse function per kind" or `Guard(sql, mode)` is not a contract: the
      third audit failed 34 of 42 tasks on exactly this. **[checked: `make backlog-plan`, for ready tasks]**
- [ ] **The graph agrees with it.** `make backlog-plan` reports no finding that names this task: no
      dependency without a reason, nothing relied on that is not a dependency, no name relied on that its
      provider never mentions, nothing it provides that another task also provides, no dependency it says
      it does not need. **[checked]**
- [ ] **It follows an exemplar.** It names the finished task of the same shape whose code it copies the
      structure of, or says it is the first of its shape and so will become the exemplar
      (`.claude/rules/exemplars.md`).
- [ ] **What is already known was consulted.** `tasks/lessons.md`, the declined list, accepted ADRs, and
      the outcome records of finished tasks of the same shape were read, and anything they rule out or
      recommend is reflected. An approach recorded as tried and rejected is not proposed again without new
      evidence.
- [ ] **Shared work is not duplicated.** Anything this task needs that another also needs exists already or
      is a library task this one depends on and lists under `reuses`. It writes no private copy.
- [ ] **Its lifecycle has owners.** For whatever it creates, some task wires it into the running service,
      exposes it on each surface it belongs on, lets it be observed, and cleans it up or expires it. Those
      tasks are named.

**Measurement**

- [ ] **Measurement is named.** The benchmark, fixture and size, and budget; or why none applies.
- [ ] **The gate can measure it.** If the eval gate applies, the golden set has a case kind and the runner
      has measures that cover this task, or tasks that add them are dependencies.
- [ ] **Telemetry is named.** The spans, metrics, and logs it adds, or why none.
- [ ] **Fixtures exist or are specified**, with the task that builds them if they do not.

**Edges**

- [ ] **Dependencies are complete.** `depends_on` lists every task that must be done first, including
      cross-cutting ones: telemetry, identity, configuration, clock, transactions, the test harness.
      **[checked: they exist, no cycles]**
- [ ] **Decisions are files.** Every question only a person can answer is a decision in `awaits`, and
      Readiness says what changes under each answer. **[checked]**
- [ ] **`touches` is accurate and narrow.** Every package, migration, proto, Makefile, and workflow it
      edits, and nothing it does not.
- [ ] **New dependencies are approved**, or an approval decision is awaited.
- [ ] **No section is empty.** **[checked]**

**Not assessed during grooming:** that implementation has been asked for. The project is in its design
phase; an approved plan is not a request to write code.

### Proving readiness

"Every task passes the check" has been true of backlogs that were wrong. Readiness of a scope is claimed
only when all of these hold, and the journal records each:

- [ ] `make backlog-check` and `make backlog-plan STRICT=1` report nothing.
- [ ] **A full pass changed nothing**: the fingerprint printed by `make backlog-plan` is the same before
      and after it.
- [ ] **The sweep tables have no blank or doubled cell** (components, operations, jobs, stored things; see
      the `charlotte-groom` skill).
- [ ] **An independent audit passed.** A reader that did not write the tasks takes a random sample (at
      least 20 tasks or 5% of the scope, whichever is larger, plus every task on the critical path's first
      five steps) and tries to implement each on paper from the task alone. The escape rate, tasks with a
      defect over tasks sampled, is recorded. Above 5%, the scope is not ready: each defect becomes a
      check or a rule, and the scope is groomed again.
- [ ] **The walking skeleton exists** for every shape of task in the scope, or the scope is the skeleton.

### How far ahead to specify

Specify in full only what can start soon: the frontier and the two waves behind it. Everything further out
is kept as an **outline** (title, kind, outcome, edges, size), state `draft`, with Readiness reading
"Outline: beyond the grooming horizon." While the walking skeleton is unfinished, every task outside it is an
outline too. `make backlog-outline APPLY=1` makes that change. **[checked: `make backlog-plan` counts them]** A task specified long before it is built is specified against
interfaces that will have changed; this run re-specified hundreds for that reason. The horizon moves as
tasks finish. A milestone is still outlined completely, so its critical path and schedule are known.

### Also, by kind

**Library**
- [ ] It says what its callers need from it, with at least two real callers. One caller means inline it.
      **[checked: section present]**
- [ ] Its scope is what those callers need and no more.

**Spike**
- [ ] One question, a time box, and the measurement or source that settles it.
- [ ] It says what will be updated with the answer: which tasks, decision, or ADR.

**Contract** (proto, schema, event shape)
- [ ] Every caller and every implementer is named, and each can proceed from it alone.

**Chore**
- [ ] The before and after are observable, and the check that shows it is named.

**Bug**
- [ ] A test that reproduces it is specified, and a golden-set case if it affected results.

### Decisions

A decision is ready to be put to a person when:

- [ ] It asks **one question**, answerable in one step. **[checked: has a question]**
- [ ] It gives **options with consequences**, and what each unblocks.
- [ ] It carries a **recommendation with its evidence**. **[checked: present]**
- [ ] `blocks` lists exactly the tasks that await it. **[checked]**
- [ ] If it would change the plan, the **proposed wording** is included.
- [ ] It blocks only what truly depends on the answer. A decision blocking tasks for two different reasons
      is two decisions.

### Epics

- [ ] An outcome, how completion is proven, and the features it implements.
- [ ] Every feature it implements is covered by at least one task.

## Additions for @jplimack/styles

Added 2026-11-29 from the first audit (`tasks/backlog/AUDIT-2026-11-29.md`, 92% escape rate). Tasks here are
built by smaller models (Sonnet, Haiku), so these hold for every task:

- [ ] Tests to write first has one line per criterion; no ranges such as "AC1–AC3".
- [ ] Each test names its assertion and the exact value it compares against.
- [ ] Each test's "fails before" reason is something this task's own change removes, not something already true.
- [ ] No two tasks provide the same thing (a vitest project, a new file, a make target); the second one
      `reuses` the first and says "create it if absent" only when the order between them is not fixed.
- [ ] Build notes for an executor have no conditional steps ("if X, otherwise …") and no elided content
      ("…"): the groomer resolves the condition and writes the content out.
- [ ] Every task id named anywhere in the task exists.
- [ ] Code written in build notes compiles under the repository's strict TypeScript settings.
- [ ] A step that needs the owner (a secret, a push from another repo, a setting) says what the builder does
      when that has not happened.
- [ ] A "before" figure (size, count, timing) names the command that records it.
- [ ] A browser check names the route, the element to look at, and what must be seen in light and in dark.
