---
name: new-component
description: Adds a component (or a batch of components) to @jplimack/styles end to end — scaffold, implementation, CSS on tokens, meta, examples, behaviour tests, gallery and MCP via the manifest — and verifies it, alone or through parallel builders in git worktrees that are merged back. Use when asked to add, build, or port a component, or to run a batch of component builders. Does not trigger for changing tokens or themes (edit packages/styles/src/tokens or theme), gallery or docs pages (apps/gallery), or the MCP server (packages/mcp).
---

# Add a component

The contract every component meets is in [references/contract.md](references/contract.md): folder layout,
the rules a reviewer enforces, and the definition of done. Read it before writing code; it is also the
brief handed to parallel builders.

## One component

1. Check it does not exist: `ls packages/styles/src/components`. Prefer composing existing components.
2. Read the Base UI doc for any primitive it wraps:
   `packages/styles/node_modules/@base-ui/react/docs/react/components/<name>.md`.
3. `make new-component NAME=<kebab-slug> CATEGORY=<category>` (categories: `internal/define.ts`).
4. Write `<slug>.tsx`, `<slug>.css`, `<slug>.meta.ts`, `<slug>.examples.tsx`, `index.ts`, and a
   `<slug>.test.tsx` for behaviour the generated suite cannot see (keyboard, callbacks, open popups).
   A component that needs an optional peer sets `entry` in its meta.
5. `make generate && make typecheck && make test`, then `make lint` (unsandboxed).
6. Look at it: `make gallery`, open `#/components/<slug>` in light and dark, open every popup.
7. Before a commit that touches server-safe components or entry points: `make test-consumers`.

## A batch of components in parallel

1. One worktree per batch from `main`:
   `git worktree add -b <batch-branch> .claude/worktrees/<batch> main`, then, unsandboxed, `make install`
   inside it (it installs the worktree's own pinned tools into its `bin/`). Install any approved
   dependency in that worktree only, then `touch node_modules/.install-stamp`.
2. Brief each builder with the contract plus the batch's slugs, intents and tests to write. Builders do
   not edit shared files; they report needed changes instead.
3. Merge each finished batch into the main checkout: copy the new component folders, fold any
   `internal/icons-<batch>.tsx` into `internal/icons.tsx` and repoint imports, add the batch's
   dependencies with exact versions, then `make fmt generate typecheck test lint`.
4. Watch for exported-name collisions between batches (two `Stat` types collided once): rename the
   less specific one.
5. Browser-check the merged pages, then commit with every hook running.

## After

Record what went wrong in `tasks/lessons.md`, and fix the contract when a builder was misled by it.
The contract is the one source for component rules; `.claude/rules/components.md` only points to it.
