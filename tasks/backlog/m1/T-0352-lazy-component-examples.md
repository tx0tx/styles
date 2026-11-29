---
id: T-0352
title: Load a component's examples only when its page opens
kind: chore
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0042
implements: []
depends_on: [T-0350, T-0351]
awaits: []
lanes: []
touches: [apps/gallery/src/lazy-export.ts, apps/gallery/src/lazy-export.test.tsx, apps/gallery/src/pages/component-page.tsx, tools/gallery-budget.ts]
reuses: [T-0350]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0042-gallery-code-split.md (draft): 'one chunk is >500 kB today'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Opening one component page downloads that component's examples only, instead of all 141 examples files and every chart dependency.

## Out of scope
- The `import * as Library from "@jplimack/styles"` lookup of playground roots, which stays until T-0362 replaces it with per-entry loading.
- Composed playground files: T-0361 reuses `lazyExport` for them.
- The full manifest: T-0353, which lands after this task (it depends on it) and then bundles `component-page.tsx` into a `component-route-*.js` chunk; this task's Measurement reads `component-page-*.js` while that chunk still exists.

## Acceptance criteria
- AC1. Given `lazyExport("a", load, "Basic", Missing)` where `load` resolves to `{ Basic: () => <p>basic</p> }`, when the returned component renders inside `<Suspense fallback={null}>`, then the text `basic` appears.
- AC2. Given `load` resolves to a module without `Basic`, or with `Basic: "not a component"`, when the component renders, then `Missing` (which renders `<p>missing</p>`) renders instead: the text `missing` appears and `basic` does not. Positive control: AC1's module with the export renders `basic`, not `missing`.
- AC3. Given `load` rejects with `new Error("boom")`, when the component renders inside the gallery `ErrorBoundary` from `apps/gallery/src/ui.tsx`, then an element with `role="alert"` and text `This preview failed to render: boom` appears.
- AC4. Given two calls `lazyExport("c", load, "Basic", Missing)` with the same key and name, when compared, then they return the same object (`toBe`), and after both render, `load` has been called exactly once. Positive control: `lazyExport("c", load, "Other", Missing)` returns a different object.
- AC5. Given `GALLERY_RULES.lazyChunks` extended with `button.examples` and `line-chart.examples`, when `make gallery-budget` runs, then it exits 0 with `initialJs` unchanged (examples left the first load in T-0351; this task shrinks the component page chunk). Positive control: before the glob is made non-eager, the same command exits 2 (the script exits 1; make prints `Error 1` and exits 2) with `error: lazy chunk button.examples was not emitted`.
- AC6. Given the dev gallery (http://localhost:5173), when `#/components/button`, `#/components/dialog` and `#/components/line-chart` are opened in light and in dark, then every example's Preview tab shows the rendered example inside `.g-preview` (each shows `Loading example…` until its file arrives), in the scheme's colours (light: paper background, dark ink; dark: dark background, light text; the line chart's series stays visible in both), with no console errors; and switching from `#/components/button` to `#/components/dialog` shows Dialog's examples ("Delete project" trigger in the first preview), not Button's.

## Cases not decided here
- A slug with no examples file: renders `Example not found.` exactly as today (the `ExampleMissing` component, the same path as AC2).
- The same example rendered twice on one page (no case exists today): the cache returns one lazy component, which React renders twice; correct by AC4.

## Tests to write first
All in `apps/gallery/src/lazy-export.test.tsx`, vitest project `docs`, run with `make test FILTER=lazy-export`. Each test uses its own cache key (`"a"`, `"b"`, `"c"`, `"d"`) because the cache is module-level. Every test first fails on the import of `./lazy-export.ts`, which does not exist.
- AC1 — `renders the named export once the module loads` — `expect(await screen.findByText("basic")).toBeInTheDocument()`.
- AC2 — `renders the fallback when the export is missing` — `it.each` over `{}` and `{ Basic: "not a component" }`: `expect(await screen.findByText("missing")).toBeInTheDocument()` and `expect(screen.queryByText("basic")).toBeNull()`.
- AC3 — `lets a failed load reach the error boundary` — `expect(await screen.findByRole("alert")).toHaveTextContent("This preview failed to render: boom")`, with `vi.spyOn(console, "error").mockImplementation(() => {})` to keep React's boundary log quiet.
- AC4 — `returns the same component for the same key and name` — `expect(first).toBe(second)`, `expect(other).not.toBe(first)`, then render both inside one `Suspense`, `await screen.findAllByText("basic")` (length 2) and `expect(load).toHaveBeenCalledTimes(1)` for a `vi.fn(() => Promise.resolve({ Basic }))` loader.
- AC5 — extend `GALLERY_RULES.lazyChunks` first, then `make gallery-budget` — fails with `error: lazy chunk button.examples was not emitted` until the glob is non-eager; afterwards exits 0 with the same `initialJs`.
- AC6 — browser check in the dev gallery at the three routes, light and dark; the report records what was seen.

## Provides
- `apps/gallery/src/lazy-export.ts`:
  `export function lazyExport<P extends object>(key: string, load: () => Promise<Record<string, unknown>>, name: string, missing: ComponentType<P>): LazyExoticComponent<ComponentType<P>>` — cached by `${key}#${name}` in a module-level `Map`, so the same arguments always return the same component (AC4); a missing or non-function export resolves to `missing` (AC2); a rejected load propagates to the nearest error boundary (AC3).
- `component-page.tsx` loads examples through `import.meta.glob<Record<string, unknown>>("../../../../packages/styles/src/components/*/*.examples.tsx")` (not eager).

## Relies on
- T-0350 — `GALLERY_RULES.lazyChunks` in `tools/gallery-budget.ts` and the `gallery-budget` make target.
- T-0351 — `ComponentPage` is loaded with `React.lazy` from the gallery shell; this task's Suspense boundaries sit inside it.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: gzip size of the `component-page-*.js` chunk, recorded before (Build notes 1) and after the change with `for f in apps/gallery/dist/assets/component-page-*.js; do echo "$f $(gzip -c "$f" | wc -c)"; done` after `make gallery-budget`; both figures go in the report. No budget on lazy chunks. First-load budget unchanged.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline fake loaders in `lazy-export.test.tsx`: `const Basic = () => <p>basic</p>;` and `const Missing = () => <p>missing</p>;`.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Run `make gallery-budget`, then the Measurement command, and write down the `component-page` chunk size (the "before").
2. Open `apps/gallery/src/pages/component-page.tsx` (`exampleModules`/`findExample` at the top, and the Examples section in `ComponentPage`) and `apps/gallery/src/ui.tsx` (`ErrorBoundary`).
3. Write `lazy-export.test.tsx` first: `import { render, screen } from "@testing-library/react";`, `import { Suspense } from "react";`, `import { describe, expect, it, vi } from "vitest";`, `import { lazyExport } from "./lazy-export.ts";`, `import { ErrorBoundary } from "./ui.tsx";`. No timers or sleeps.
4. `lazy-export.ts`, exactly:
   ```ts
   import { type ComponentType, type LazyExoticComponent, lazy } from "react";

   const cache = new Map<string, unknown>();

   /** A lazy component for one named export, created once per module key and export name. */
   export function lazyExport<P extends object>(
     key: string,
     load: () => Promise<Record<string, unknown>>,
     name: string,
     missing: ComponentType<P>,
   ): LazyExoticComponent<ComponentType<P>> {
     const id = `${key}#${name}`;
     const cached = cache.get(id);
     if (cached) return cached as LazyExoticComponent<ComponentType<P>>;
     const component = lazy(() =>
       load().then((module) => {
         const value = module[name];
         return { default: typeof value === "function" ? (value as ComponentType<P>) : missing };
       }),
     );
     cache.set(id, component);
     return component;
   }
   ```
5. In `component-page.tsx`: replace the eager glob with `const exampleLoaders = import.meta.glob<Record<string, unknown>>("../../../../packages/styles/src/components/*/*.examples.tsx");`. Add `function ExampleMissing() { return <p>Example not found.</p>; }`. Rewrite `findExample` as:
   ```ts
   function findExample(
     slug: string,
     name: string,
   ): ComponentType | LazyExoticComponent<ComponentType> {
     const entry = Object.entries(exampleLoaders).find(([path]) =>
       path.endsWith(`/${slug}/${slug}.examples.tsx`),
     );
     return entry ? lazyExport(entry[0], entry[1], name, ExampleMissing) : ExampleMissing;
   }
   ```
   In the Examples section render `<ErrorBoundary><Suspense fallback={<p className="g-meta">Loading example…</p>}><Example /></Suspense></ErrorBoundary>` (the `Example ? … : <p>Example not found.</p>` branch goes away; `ExampleMissing` covers it). Add `Suspense` and `type LazyExoticComponent` to the `react` import and `import { lazyExport } from "../lazy-export.ts";`.
6. Append `button.examples` and `line-chart.examples` to `GALLERY_RULES.lazyChunks` and run `make gallery-budget`. Vite names each glob chunk after its file (`button.examples-<hash>.js`). When either name is still reported as not emitted after step 5, stop and report the output of `ls apps/gallery/dist/assets | grep examples` instead of changing the prefix.
7. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so); then the AC6 browser check in light and dark, and the Measurement "after" figure.
8. Pitfalls: `TabsPanel value="preview" keepMounted` stays as is, so the preview loads on page open. Never call `lazy()` inside a component body (it would remount on every render); always go through `lazyExport`.
