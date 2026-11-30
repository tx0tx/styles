---
id: T-0260
title: Let apps set right-to-left reading direction through the library
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-003
decomposed_from: ""
implements: []
depends_on: []
awaits: [D-015]
lanes: []
touches: [packages/styles/src/index.ts, packages/styles/src/direction.test.tsx, packages/styles/src/components/drawer/drawer.meta.ts, packages/styles/manifest.generated.json]
reuses: []
profile: ""
relates_to: [T-0264]
derived_from: "E-003 proven-when: right-to-left; drawer.meta.ts tells RTL apps to wrap in Base UI's DirectionProvider, which apps cannot import through this library"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: []
---

## Outcome
An app wraps its tree in `DirectionProvider` imported from `@jplimack/styles`, and Drawer follows that reading direction.

## Out of scope
- The gallery's direction switch — T-0261.
- Carousel reading the direction — T-0264 (it uses Base UI's `useDirection`, which this provider feeds).
- Setting `dir` on the document: the app's job; the provider does not touch the DOM.
- A `dir` prop on `StylesProvider`: option B of D-015, not chosen (D-015 answered A).

## Acceptance criteria
D-015 is answered: option A.
- AC1. Given `import { DirectionProvider } from "./index.ts"` (the main entry), when `<DirectionProvider direction="rtl">` wraps a `Drawer side="start"` and the drawer is opened, then the dialog has `data-swipe-direction="right"`. Positive control: the same test without the provider sees `"left"` (as the existing drawer test asserts).
- AC2. Given `import { type DirectionProviderProps, type TextDirection } from "./index.ts"` in `direction.test.tsx`, when `make typecheck` runs, then it exits 0. (`make pack-check` is a gate in Build notes 5, not part of this criterion: it already passes before the work.)

## Cases not decided here
- `direction` omitted: Base UI's default `"ltr"` (its docs) — follows from Base UI, not tested here.
- Nested providers: the nearest wins (React context) — not tested here.

## Tests to write first
- AC1 — "follows the reading direction from the library's DirectionProvider" — `packages/styles/src/direction.test.tsx` (new), project `styles` — asserts `expect(await screen.findByRole("dialog")).toHaveAttribute("data-swipe-direction", "right")` after clicking "Open filters" — fails until implemented because `DirectionProvider` is not exported from `./index.ts`, so the import is `undefined` and rendering throws "Element type is invalid".
- AC2 — `make typecheck` over the same file, which declares `const direction: TextDirection = "rtl";` and `const props: DirectionProviderProps = { direction };` and renders `<DirectionProvider {...props}>` — fails until implemented with TS2305 "Module './index.ts' has no exported member 'TextDirection'" (and `DirectionProviderProps`).

## Provides
- `export { DirectionProvider, type DirectionProviderProps, type TextDirection } from "@base-ui/react/direction-provider";` in `packages/styles/src/index.ts`, with `DirectionProvider: React.FC<{ children?: ReactNode; direction?: "ltr" | "rtl" }>` and `type TextDirection = "ltr" | "rtl"` (Base UI 1.9 types) (AC1, AC2).
- Drawer meta a11y note reworded to point at the library export.

## Relies on
- None: no task dependency. Uses Base UI 1.9's `@base-ui/react/direction-provider` (exports `DirectionProvider`, `useDirection`, `TextDirection`, `DirectionProviderProps`; read in `node_modules/@base-ui/react/direction-provider/index.d.ts`).

## Contract
Additive public API on the main entry: `DirectionProvider` (component), `DirectionProviderProps`, `TextDirection` (types). Not breaking. With the owner's go-ahead, commit as `feat: export DirectionProvider for right-to-left apps`; without it, leave the change uncommitted and say so in the report.

## Measurement
- Benchmark: None: a re-export of a module Drawer and Toast already import, so the main entry gains one export statement. `make pack-check` runs as a gate and must pass.
- Eval gate: None: this project has no eval gate.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline in `direction.test.tsx`, every name imported from `./index.ts`:
```tsx
function Fixture() {
  const direction: TextDirection = "rtl";
  const props: DirectionProviderProps = { direction };
  return (
    <DirectionProvider {...props}>
      <Drawer side="start">
        <DrawerTrigger>Open filters</DrawerTrigger>
        <DrawerContent closeLabel="Dismiss">
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Narrow the list.</DrawerDescription>
        </DrawerContent>
      </Drawer>
    </DirectionProvider>
  );
}
```
Positive control for AC1: the existing test "slides from the physical edge that matches the logical side" in `components/drawer/drawer.test.tsx` renders the same drawer with no provider and sees `"left"`; it is left unchanged.

## Readiness
All Definition of Ready items hold.

## Readiness notes
D-015 is answered (option A, 2026-11-29); this task is written for that answer. All other Definition of Ready items hold. Exemplar: none of the same shape (first public re-export of a Base UI module); the test copies `components/drawer/drawer.test.tsx`.

## Build notes
1. Read `packages/styles/src/index.ts`, `components/drawer/drawer.test.tsx` (the "slides from the physical edge" test is the pattern), `components/drawer/drawer.meta.ts` line 25, and `node_modules/@base-ui/react/direction-provider/DirectionProvider.d.ts` (under `packages/styles/`).
2. Write `direction.test.tsx` first (imports: `render, screen` from `@testing-library/react`, `userEvent` from `@testing-library/user-event`, `describe, expect, it` from `vitest`, and `DirectionProvider, type DirectionProviderProps, Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger, type TextDirection` from `./index.ts`). One test: render `<Fixture />`, `await userEvent.click(screen.getByRole("button", { name: "Open filters" }))`, then the AC1 assertion. Run `make test FILTER=direction` and `make typecheck`; see both fail as described in Tests to write first.
3. Add the export line (Provides) to `index.ts`, keeping the file's existing order style (one statement per source module).
4. Reword `drawer.meta.ts` line 25 to: "`start` and `end` follow the reading direction from `DirectionProvider` (exported by this package); wrap right-to-left apps in it as well as setting `dir`."
5. Gates: `make generate`, `make typecheck`, `make test`, `make pack-check` (regression gate: `attw` and `publint` exit 0 with the new export), `make test-consumers` (unsandboxed; proves server components still build with the new export in the main entry; Base UI's `DirectionProvider.mjs` starts with `'use client'`). The unsandboxed run needs the owner's approval at the permission prompt; if it is refused, report it as "not run: unsandboxed run not approved" and do not mark the task done.
6. Pitfalls: the main entry must never import an optional peer (Base UI is a direct dependency, so this is allowed); `DirectionProvider` is a client component from Base UI — do not add `"use client"` to `index.ts`.

## Evidence
- Built by a Haiku builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
