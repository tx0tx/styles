# Lessons

- The local machine ships GNU make 3.81: no `.SHELLFLAGS`, `.ONESHELL`, or `$(file ...)`. Recipes must fail explicitly.
- Claude Code's command sandbox blocks writes to `.git`, `~/.npm/_cacache`, `~/Library/pnpm` and `~/.cache/trunk`; git, installs and trunk need a permission-gated unsandboxed run.
