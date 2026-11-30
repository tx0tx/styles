@AGENTS.md

## Rules and skills

| Loads | Rules |
| --- | --- |
| Always | `charlotte.md` (memory and work live in Charlotte) · `invariants.md` |
| `packages/styles/src/components/**` | `components.md` (component contract and pitfalls) |

Skills: `charlotte-groom` (make the backlog ready), `charlotte-feature` (build a ready task or a
feature), `charlotte-improve` (fix the rules and skills that misled), `new-component` (this project:
add a component end to end), `frontend-design` (visual work), `dataviz` (charts), `nextjs` (fixture and
consumer setup), `github-actions` and `ci-drift` (workflows), `trunk` (lint config), `review` (before
commit).

Work lives in `tasks/backlog/` (`make backlog-check`, `make backlog-plan`); `tasks/todo.md` is an
archived checklist, already imported. Lessons are in `tasks/lessons.md`, decisions in `docs/adr/`.

## Gotchas

- macOS ships GNU make 3.81: no `.SHELLFLAGS`, `.ONESHELL` or `$(file …)`; recipes must fail explicitly.
- Claude Code's command sandbox blocks writes to `.git`, the pnpm store and Trunk's cache: git, installs,
  `make lint`/`fmt` and fixture builds need an unsandboxed run.
- Trunk's pre-commit hook needs a git HEAD; the user-level review hook (`/review --staged --strict`)
  reports only a count when it blocks — run the review to see findings, never skip it.
- `make test FILTER=x` filters test file names; every component example runs from
  `packages/styles/src/manifest.test.tsx`, so there is no per-component filter.
- jsdom lacks `IntersectionObserver`, `ResizeObserver` and `scrollIntoView`; `tools/test-setup.ts`
  gives every test inert versions. Stub your own only when a test needs the observer to report
  something. The generated suite opens every element with `aria-haspopup` or a closed `button[aria-expanded]` and runs axe on the whole document; popups that open on hover, focus or right-click still need a behaviour test.
- Node comes from `.node-version`, installed into `bin/` by make (checksum-verified); the system `node`
  is never used, so a broken Homebrew Node does not matter here.
- `make backlog-*` runs `charlotte-backlog` from PATH; Go installs it to `~/go/bin`, so add that to
  PATH or pass `BACKLOG=~/go/bin/charlotte-backlog`.
- Parallel component builders work in git worktrees under `.claude/worktrees/`: see the
  `new-component` skill.

<!-- markdownlint-disable-file MD041 -->
