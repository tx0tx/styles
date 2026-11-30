---
id: T-0352
title: Load a component's examples only when its page opens
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0042
implements: []
depends_on: [T-0351, T-0438]
awaits: []
lanes: []
touches: [apps/gallery/src/lazy-export.ts, apps/gallery/src/lazy-export.test.tsx, apps/gallery/src/pages/component-page.tsx, apps/gallery/src/pages/component-page.test.tsx, tools/gallery-budget.ts]
reuses: [T-0438]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0042-gallery-code-split.md (draft): 'one chunk is >500 kB today'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0351, T-0438]
---

## Outcome
Opening one component page downloads that component's examples only, instead of all 141 examples files and every chart dependency.

## Out of scope
- The `import * as Library from "@jplimack/styles"` lookup of playground roots, which stays until T-0362 replaces it with per-entry loading.
- Composed playground files: T-0361 reuses `lazyExport` for them.
- The full manifest: T-0353, which lands after this task (it depends on it) and then bundles `component-page.tsx` into a `component-route-*.js` chunk; this task's Measurement reads `component-page-*.js` while that chunk still exists.
- Browser and screenshot checks: none (the owner stopped browser testing). Example rendering is proven in jsdom (AC6); colours are untouched (no CSS changes).

## Acceptance criteria
- AC1. Given `lazyExport("a", load, "Basic", Missing)` where `load` resolves to `{ Basic }` (`Basic` renders `<p>basic</p>`), when the returned component renders inside `<Suspense fallback={null}>`, then the text `basic` appears.
- AC2. Given `load` resolves to `{}` (key `"b1"`) or to `{ Basic: "not a component" }` (key `"b2"`), when the component renders, then `Missing` (which renders `<p>missing</p>`) renders instead: the text `missing` appears and `basic` does not. Positive control: AC1's module with the export renders `basic` and not `missing` in the same kind of test.
- AC3. Given `load` rejects with `new Error("boom")` (key `"d"`), when the component renders inside the gallery `ErrorBoundary` from `apps/gallery/src/ui.tsx`, then an element with `role="alert"` and text `This preview failed to render: boom` appears.
- AC4. Given two calls `lazyExport("c", load, "Basic", Missing)`, when compared, then they return the same object (`toBe`), and after both render, `load` has been called exactly once. Positive control: `lazyExport("c", load, "Other", Missing)` returns a different object.
- AC5. Given `GALLERY_RULES.lazyChunks` extended with `button.examples` and `line-chart.examples`, when `make gallery-budget` runs, then it exits 0 and the printed `initial JavaScript` stays within `initialJs: 350_000` (unchanged). Positive control: with the eager glob still in place, the same command exits 2 (the script exits 1; make prints `Error 1`) with `error: lazy chunk button.examples was not emitted` and `error: lazy chunk line-chart.examples was not emitted` (observed on the pre-flight copy).
- AC6. Given `ComponentPage` rendered in jsdom for `button` and for `line-chart`, when it first renders, then every example preview shows `Loading example…` (6 for button, 3 for line-chart), and once the files arrive no `Loading example…` remains and no example preview shows `Example not found.`; and given the page re-rendered from `button` to `dialog`, then the first example preview holds the button "Delete project" and no button "Solid". Positive control: before the switch the same test finds the button "Solid" in that first preview.

## Cases not decided here
- A slug with no examples file: renders `Example not found.` exactly as today (the `ExampleMissing` component, the same path as AC2).
- The same example rendered twice on one page (no case exists today): the cache returns one lazy component, which React renders twice; correct by AC4.

## Tests to write first
`apps/gallery/src/lazy-export.test.tsx` (vitest project `docs`, `make test FILTER=lazy-export`); each test uses its own cache key because the cache is module-level. Every test in it fails before on the import of `./lazy-export.ts`, which does not exist.
- AC1 — `renders the named export once the module loads` — `expect(await screen.findByText("basic")).toBeInTheDocument()` and `expect(screen.queryByText("missing")).toBeNull()`.
- AC2 — `renders the fallback when the export is missing (%s)` — `it.each` over `["b1", {}]` and `["b2", { Basic: "not a component" }]`: `expect(await screen.findByText("missing")).toBeInTheDocument()` and `expect(screen.queryByText("basic")).toBeNull()`.
- AC3 — `lets a failed load reach the error boundary` — `expect(await screen.findByRole("alert")).toHaveTextContent("This preview failed to render: boom")`, with `vi.spyOn(console, "error").mockImplementation(() => {})` to keep React's boundary log quiet.
- AC4 — `returns the same component for the same key and name` — `expect(First).toBe(Second)`, `expect(Other).not.toBe(First)`, `expect(await screen.findAllByText("basic")).toHaveLength(2)`, `expect(load).toHaveBeenCalledTimes(1)`.
- AC5 — extend `GALLERY_RULES.lazyChunks` first (Build notes 3), then `make gallery-budget` — fails with the two `lazy chunk … was not emitted` errors of AC5 because the eager glob bundles every examples file into `component-page-*.js`; exits 0 after Build notes 5.
- AC6 — `apps/gallery/src/pages/component-page.test.tsx` (project `docs`, `make test FILTER=component-page`), 3 tests: `loads the %s examples when the page opens` (`it.each(["button", "line-chart"])`) asserts `screen.getAllByText("Loading example…")` has length `component.examples.length`, then `waitFor` until `queryAllByText("Loading example…")` has length 0, then each `.g-preview` inside the "Examples" region has `textContent` not containing `"Example not found."` and `childElementCount > 0`; it fails before with `Unable to find an element with the text: Loading example…` (the eager glob renders synchronously; observed). `shows the new component's examples after switching pages` asserts the first preview has the button `"Solid"`, then after `rerender` with `dialog` the button `"Delete project"` and no `"Solid"`; it passes before and after (regression guard: lazy loading must not show the previous component's examples).

## Provides
- `apps/gallery/src/lazy-export.ts`:
  `export function lazyExport<P extends object>(key: string, load: () => Promise<Record<string, unknown>>, name: string, missing: ComponentType<P>): LazyExoticComponent<ComponentType<P>>` — cached by `${key}#${name}` in a module-level `Map`, so the same arguments always return the same component (AC4); a missing or non-function export resolves to `missing` (AC2); a rejected load propagates to the nearest error boundary (AC3).
- `component-page.tsx` loads examples through `import.meta.glob<Record<string, unknown>>("../../../../packages/styles/src/components/*/*.examples.tsx")` (not eager), so Vite emits one `<slug>.examples-<hash>.js` chunk per component.
- `GALLERY_RULES.lazyChunks` gains `"button.examples"` and `"line-chart.examples"` (AC5).

## Relies on
- T-0438 — `GALLERY_RULES.lazyChunks` (`string[]`) in `tools/gallery-budget.ts`, checked by `checkGallery(html, assets, rules)` in `tools/initial-assets.ts` with the message `lazy chunk ${prefix} was not emitted`, and the `gallery-budget` make target.
- T-0351 — `ComponentPage` is loaded with `React.lazy` from `apps/gallery/src/app.tsx`, so this task's per-example Suspense boundaries sit inside the page chunk; `GALLERY_RULES.lazyChunks` already lists the twelve page chunks ending with `"favicon"`, and `initialJs: 350_000`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: gzip size of the `component-page-*.js` chunk, measured with `for f in apps/gallery/dist/assets/component-page-*.js; do echo "$f $(gzip -c "$f" | wc -c)"; done` after `make gallery-budget`. Before: 393,299 bytes (pre-flight copy of main after T-0351, Build notes 1 records the builder's own figure); after on the pre-flight copy: 128,119. Both figures go in the report. No budget on lazy chunks; first-load budget unchanged (330,609 measured after, within 350,000).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline fake loaders in `lazy-export.test.tsx` (`Basic`, `Missing`); `component-page.test.tsx` reads `packages/styles/manifest.generated.json` and the real examples files.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 on a scratch copy of main with T-0351 applied (main has since gained T-0212 and `apps/gallery/src/test-env.d.ts`; neither touches these files): Build notes 2–5 applied verbatim; `make typecheck` and `make test` passed (139 files, 2533 tests, together with T-0370, T-0371 and T-0432); `make gallery-budget` exited 0. The AC5 positive control and the AC6 loading test's before state were observed on the original `component-page.tsx`. Changes from the earlier draft: the AC6 browser check became the jsdom test `component-page.test.tsx` (the playground has its own `.g-preview`, so previews are read from the "Examples" region only); AC2's two rows use separate cache keys (`b1`, `b2`), since one key would return the first row's cached component; the conditional "when a name is not emitted" step was removed (Vite 8 emits `button.examples-*.js`, `line-chart.examples-*.js`, observed). Shared-file edit: `tools/gallery-budget.ts` only gains two lines after `"favicon",`; no other wave-7 task edits that file or `component-page.tsx`. Executor: sonnet.

## Build notes
1. Run `make gallery-budget`, then the Measurement command, and write down the `component-page` chunk size (the "before"; 393,299 on the pre-flight copy).
2. Create `apps/gallery/src/lazy-export.test.tsx` with exactly:
   ```tsx
   import { render, screen } from "@testing-library/react";
   import { Suspense } from "react";
   import { describe, expect, it, vi } from "vitest";
   import { lazyExport } from "./lazy-export.ts";
   import { ErrorBoundary } from "./ui.tsx";

   const Basic = () => <p>basic</p>;
   const Missing = () => <p>missing</p>;

   describe("lazyExport", () => {
     it("renders the named export once the module loads", async () => {
       const Example = lazyExport("a", () => Promise.resolve({ Basic }), "Basic", Missing);
       render(
         <Suspense fallback={null}>
           <Example />
         </Suspense>,
       );
       expect(await screen.findByText("basic")).toBeInTheDocument();
       expect(screen.queryByText("missing")).toBeNull();
     });

     it.each([
       ["b1", {}],
       ["b2", { Basic: "not a component" }],
     ])("renders the fallback when the export is missing (%s)", async (key, module) => {
       const Example = lazyExport(key, () => Promise.resolve(module), "Basic", Missing);
       render(
         <Suspense fallback={null}>
           <Example />
         </Suspense>,
       );
       expect(await screen.findByText("missing")).toBeInTheDocument();
       expect(screen.queryByText("basic")).toBeNull();
     });

     it("lets a failed load reach the error boundary", async () => {
       vi.spyOn(console, "error").mockImplementation(() => {});
       const Example = lazyExport("d", () => Promise.reject(new Error("boom")), "Basic", Missing);
       render(
         <ErrorBoundary>
           <Suspense fallback={null}>
             <Example />
           </Suspense>
         </ErrorBoundary>,
       );
       expect(await screen.findByRole("alert")).toHaveTextContent(
         "This preview failed to render: boom",
       );
     });

     it("returns the same component for the same key and name", async () => {
       const load = vi.fn(() => Promise.resolve({ Basic }));
       const First = lazyExport("c", load, "Basic", Missing);
       const Second = lazyExport("c", load, "Basic", Missing);
       const Other = lazyExport("c", load, "Other", Missing);
       expect(First).toBe(Second);
       expect(Other).not.toBe(First);
       render(
         <Suspense fallback={null}>
           <First />
           <Second />
         </Suspense>,
       );
       expect(await screen.findAllByText("basic")).toHaveLength(2);
       expect(load).toHaveBeenCalledTimes(1);
     });
   });
   ```
   and `apps/gallery/src/pages/component-page.test.tsx` with exactly:
   ```tsx
   import { type Manifest, ThemeProvider } from "@jplimack/styles";
   import { render, screen, waitFor, within } from "@testing-library/react";
   import { describe, expect, it } from "vitest";
   import manifestJson from "../../../../packages/styles/manifest.generated.json" with {
     type: "json",
   };
   import { ComponentPage } from "./component-page.tsx";

   const manifest = manifestJson as Manifest;
   /** The first import of an examples file (and the chart library) takes seconds in jsdom. */
   const FIND_TIMEOUT_MS = 15_000;
   const TEST_TIMEOUT_MS = 20_000;

   function componentDoc(slug: string) {
     const component = manifest.components.find((candidate) => candidate.slug === slug);
     if (!component) throw new Error(`no component ${slug} in the manifest`);
     return component;
   }

   /** The example previews only: the playground has a `.g-preview` of its own. */
   function previews(): HTMLElement[] {
     const examples = screen.getByRole("region", { name: "Examples" });
     return [...examples.querySelectorAll<HTMLElement>(".g-preview")];
   }

   describe("component page examples", () => {
     it.each(["button", "line-chart"])(
       "loads the %s examples when the page opens",
       async (slug) => {
         const component = componentDoc(slug);
         render(
           <ThemeProvider>
             <ComponentPage component={component} previewWidth="100%" />
           </ThemeProvider>,
         );
         expect(screen.getAllByText("Loading example…")).toHaveLength(component.examples.length);
         await waitFor(() => expect(screen.queryAllByText("Loading example…")).toHaveLength(0), {
           timeout: FIND_TIMEOUT_MS,
         });
         expect(previews()).toHaveLength(component.examples.length);
         for (const preview of previews()) {
           expect(preview.textContent).not.toContain("Example not found.");
           expect(preview.childElementCount).toBeGreaterThan(0);
         }
       },
       TEST_TIMEOUT_MS,
     );

     it(
       "shows the new component's examples after switching pages",
       async () => {
         const { rerender } = render(
           <ThemeProvider>
             <ComponentPage key="button" component={componentDoc("button")} previewWidth="100%" />
           </ThemeProvider>,
         );
         await within(previews()[0] as HTMLElement).findByRole(
           "button",
           { name: "Solid" },
           { timeout: FIND_TIMEOUT_MS },
         );
         rerender(
           <ThemeProvider>
             <ComponentPage key="dialog" component={componentDoc("dialog")} previewWidth="100%" />
           </ThemeProvider>,
         );
         const trigger = await within(previews()[0] as HTMLElement).findByRole(
           "button",
           { name: "Delete project" },
           { timeout: FIND_TIMEOUT_MS },
         );
         expect(trigger).toBeInTheDocument();
         expect(
           within(previews()[0] as HTMLElement).queryByRole("button", { name: "Solid" }),
         ).toBeNull();
       },
       TEST_TIMEOUT_MS,
     );
   });
   ```
   Run `make test FILTER=lazy-export` (fails: `./lazy-export.ts` does not exist) and `make test FILTER=component-page` (the two loading rows fail, the switching test passes).
3. In `tools/gallery-budget.ts`, insert two lines directly after the line `    "favicon",` inside `lazyChunks`:
   ```ts
       "button.examples",
       "line-chart.examples",
   ```
   Run `make gallery-budget`: it exits 2 with the two errors of AC5.
4. Create `apps/gallery/src/lazy-export.ts` with exactly:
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
5. In `apps/gallery/src/pages/component-page.tsx`:
   - Replace `import { type ComponentType, createElement, useState } from "react";` with
     ```tsx
     import {
       type ComponentType,
       createElement,
       type LazyExoticComponent,
       Suspense,
       useState,
     } from "react";
     import { lazyExport } from "../lazy-export.ts";
     ```
   - Replace the block from `const exampleModules = import.meta.glob<Record<string, ComponentType>>(` through the closing `}` of `function findExample` with:
     ```tsx
     const exampleLoaders = import.meta.glob<Record<string, unknown>>(
       "../../../../packages/styles/src/components/*/*.examples.tsx",
     );

     function ExampleMissing() {
       return <p>Example not found.</p>;
     }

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
   - Replace `{Example ? <Example /> : <p>Example not found.</p>}` (inside the preview `ErrorBoundary`) with
     ```tsx
     <Suspense fallback={<p className="g-meta">Loading example…</p>}>
       <Example />
     </Suspense>
     ```
   Run `make test FILTER=lazy-export` (5 pass), `make test FILTER=component-page` (3 pass), `make gallery-budget` (exit 0).
6. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so in the report); then the Measurement "after" figure. Commit as `chore: load a component's examples only when its page opens` with a body line `component-page chunk <before> -> <after> bytes gzipped.`
7. Pitfalls: `TabsPanel value="preview" keepMounted` stays as is, so the preview loads on page open. Never call `lazy()` inside a component body (it would remount on every render); always go through `lazyExport`. Biome's existing `useExhaustiveDependencies` finding in `app.tsx` is not this task's.

## Evidence
- Built by a Sonnet builder from this specification, commit 5594b56, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2523 passed. `make test-react18`: 2523 passed. `make gallery-budget`: 330,598 / 350,000 JS. `make test-consumers`: 3 built. `make generate-check`: pass.
