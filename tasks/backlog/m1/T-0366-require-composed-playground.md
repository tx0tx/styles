---
id: T-0366
title: Reject a bare-root playground on a multi-part component
kind: chore
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0041
implements: []
depends_on: [T-0360, T-0363, T-0364, T-0365]
awaits: []
lanes: []
touches: [tools/playground-source.ts, tools/playground-source.test.ts, tools/manifest.ts]
reuses: [T-0360]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0041-composed-playground.md (draft): docs never drift — a new multi-part component must not regress to a bare-root playground"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0360, T-0363, T-0364, T-0365]
---

## Outcome
`make generate` fails when a component with more than one part declares a playground with no children and no `<slug>.playground.tsx`.

## Out of scope
- Writing the missing playground files: T-0363, T-0364, T-0365 (all must be done first, or this check fails the build).
- Components without `playground` in their meta: not affected.

## Acceptance criteria
- AC1. Given `{ parts: ["Drawer", "DrawerTrigger"], playground: { props: { side: "end" } }, hasPlaygroundFile: false }`, when `bareRootPlayground("drawer", meta, hasPlaygroundFile)` runs, then it returns the message `drawer: meta.playground renders Drawer alone; add drawer.playground.tsx or set playground.children`.
- AC2. Given the same meta with `hasPlaygroundFile: true`, or with `playground.children` set, or with one part only, or with no `playground`, when it runs, then it returns `undefined`. Positive control: AC1's input returns the message.
- AC3. Given the tree after T-0363 to T-0365, when `make generate` runs, then it succeeds; and given `drawer.playground.tsx` temporarily renamed, it fails with AC1's message (manual control, reverted).

## Cases not decided here
None: the four exempting conditions and the failing one are all in AC1 and AC2.

## Tests to write first
All in `tools/playground-source.test.ts` (created by T-0360), vitest project `tools`, run with `make test FILTER=playground-source`. Each new test first fails because `bareRootPlayground` is not exported from `./playground-source.ts`.
- AC1 — `flags a multi-part bare-root playground` — `expect(bareRootPlayground("drawer", drawer, false)).toBe("drawer: meta.playground renders Drawer alone; add drawer.playground.tsx or set playground.children")`.
- AC2 — four tests, each `expect(<call>).toBeUndefined()`: `accepts a playground file` with `bareRootPlayground("drawer", drawer, true)`; `accepts playground children` with `bareRootPlayground("drawer", { ...drawer, playground: { children: "Open" } }, false)`; `accepts a single-part component` with `bareRootPlayground("drawer", { ...drawer, parts: ["Drawer"] }, false)`; `accepts a component without a playground` with `bareRootPlayground("drawer", withoutPlayground, false)` (Fixtures).
- AC3 — `make generate` (exit 0), then the rename control (make exits 2 because the generator exits 1, with `error: drawer: meta.playground renders Drawer alone; add drawer.playground.tsx or set playground.children`), recorded in the report; before this task the rename control exits 0, because nothing checks for the file.

## Provides
- `tools/playground-source.ts`: `export function bareRootPlayground(slug: string, meta: ComponentMeta, hasPlaygroundFile: boolean): string | undefined`.
- `tools/manifest.ts` calls it for every component and `fail`s with the returned message.

## Relies on
- T-0360 — `tools/playground-source.ts` and its test file in the `tools` vitest project.
- T-0363 — `playgroundJsx` for `drawer`, `popover`, `menu`.
- T-0364 — `playgroundJsx` for `breadcrumbs`, `sub-nav`, `bottom-nav`, `navbar`, `sidebar`.
- T-0365 — `playgroundJsx` for `list`, `description-list`, `bento-grid`, `stepper`, `toggle-group`, `radio`.

## Contract
None: a generator check; nothing published changes.

## Measurement
- Benchmark: None: no hot path.
- Eval gate: None: not applicable.

## Telemetry
None: a build check emits none.

## Fixtures
An inline `ComponentMeta` literal in the test (`import type { ComponentMeta } from "../packages/styles/src/internal/define.ts";`):
`const drawer: ComponentMeta = { name: "Drawer", category: "overlays", description: "A panel that slides in from an edge.", parts: ["Drawer", "DrawerTrigger"], a11y: ["Focus moves into the panel when it opens."], playground: { props: { side: "end" } } };` The AC2 variants are built from it with spreads; the no-playground variant is `const { playground: _unused, ...withoutPlayground } = drawer;`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 9 (T-0362 to T-0365 applied): the build notes were applied as written; the Build notes step 4 `jq` query printed nothing, `make test FILTER=playground-source` passed (11 tests), `make generate` exited 0, and with `drawer.playground.tsx` moved to `$TMPDIR` it exited 2 printing `error: drawer: meta.playground renders Drawer alone; add drawer.playground.tsx or set playground.children` (moved back afterwards, `make generate` exited 0 again). Exemplar: `extractPlaygroundJsx` in the same file (T-0360). No file is shared with another wave-10 task.

## Build notes
1. Open `tools/playground-source.ts`, its test, and the component loop in `tools/manifest.ts` (the `playgroundFile` block T-0360 added).
2. Write the tests, then add to `tools/playground-source.ts` (with `import type { ComponentMeta } from "../packages/styles/src/internal/define.ts";`):
   ```ts
   /** The problem with a multi-part component whose playground would render its root alone, if any. */
   export function bareRootPlayground(
     slug: string,
     meta: ComponentMeta,
     hasPlaygroundFile: boolean,
   ): string | undefined {
     const multiPart = (meta.parts?.length ?? 1) > 1;
     if (!multiPart || !meta.playground || meta.playground.children !== undefined || hasPlaygroundFile)
       return undefined;
     return `${slug}: meta.playground renders ${meta.name} alone; add ${slug}.playground.tsx or set playground.children`;
   }
   ```
3. `tools/manifest.ts`: import `bareRootPlayground` next to `extractPlaygroundJsx`, and right after the `playgroundFile` block add `const bareRoot = bareRootPlayground(slug, meta, existsSync(playgroundFile));` and `if (bareRoot) fail(bareRoot);`.
4. Before committing, confirm with `jq -r '.components[] | select(((.parts // []) | length) > 1 and .playground != null and .playground.children == null and .playgroundJsx == null) | .slug' packages/styles/manifest.generated.json` that the output is empty (on 2026-11-29, before T-0363 to T-0365, it listed the 14 slugs those tasks cover: bento-grid bottom-nav breadcrumbs description-list drawer list menu navbar popover radio sidebar stepper sub-nav toggle-group).
5. Gates: `make generate`, `make typecheck`, `make test`, `make lint` (unsandboxed; when it cannot run, say so).
6. The `new-component` skill's contract already says to add a playground file for multi-part components (T-0360); nothing else to document.

## Evidence
- Built by a Haiku builder from this specification, commit 7444088, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2633 passed. `make test-react18`: 2633 passed. `make pack-check`: pass. `make test-consumers`: 3 built. `make gallery-budget`: 151,309 / 160,000 JS. `make generate-check`: pass.
