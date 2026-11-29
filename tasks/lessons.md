# Lessons

- The local machine ships GNU make 3.81: no `.SHELLFLAGS`, `.ONESHELL`, or `$(file ...)`. Recipes must fail explicitly.
- Claude Code's command sandbox blocks writes to `.git`, `~/.npm/_cacache`, `~/Library/pnpm` and `~/.cache/trunk`; git, installs and trunk need a permission-gated unsandboxed run.
- Trunk's pre-commit hook cannot run on a repository with no commits. The first commit needs an empty root commit made with plumbing (`git commit-tree`), so the real commit still runs every hook.
- The pre-commit review hook only reports a count. Run `/review --staged --strict` (or independent review passes) to see the findings; do not use its skip variable.
- `make test-consumers` is the only gate that catches server-component breakage: a hook from a `"use client"` module (such as `useDefaults`) must never be called in a server-safe component.
- `make lint` through Trunk is stricter than Biome run on its own (unused suppressions, yamllint, markdownlint). Run it before every commit.
- Class names containing `jp-theme-` are reserved for theme scopes; a component using one gets its tokens reset.
- `make test FILTER=` filters test file names. Component examples all run from `manifest.test.tsx`, so there is no per-component filter.
- Parallel builders work in `.claude/worktrees/<batch>` with `PNPM` pointing at the main checkout's `bin/`; installs and git need an unsandboxed run, everything else runs sandboxed.
- The user-level review hook reviews the staged index before the Bash command runs, so `git add && git commit` in one command reviews the old index. Stage in one command, commit in the next.
- The strict review finds a few new issues on each pass; fix them and rerun rather than skip it.
- Never type a destructive command as a placeholder. A stray `git checkout -- .` during a merge would have discarded uncommitted work; it only failed because a file was unmerged.
- Before adding a backlog task, take the next free ID from `ls tasks/backlog/*/` — two tasks once got IDs that were already taken.
