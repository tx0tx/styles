---
id: T-0362
title: Render chart playgrounds from the component's own entry point
kind: bug
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0041
implements: []
depends_on: [T-0352, T-0361]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/component-page.tsx, apps/gallery/src/pages/component-page.test.tsx, apps/gallery/src/lazy-export.ts, apps/gallery/src/lazy-export.test.tsx, apps/gallery/vite.config.ts, apps/gallery/tsconfig.json, vitest.config.ts]
reuses: [T-0352]
profile: ""
relates_to: []
derived_from: "Found while grooming T-0041: component-page.tsx looks roots up only in `@jplimack/styles`, so the 12 chart playgrounds (entry `charts` or `charts/financial`) render nothing"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0352, T-0361]
---

## Outcome
The playground on every chart component's page renders the chart instead of an empty section.

## Out of scope
- Composed playgrounds for charts (charts are single-part): none needed.
- Chart rendering itself: unchanged.
- How the gallery looks in a browser: not checked in this task (browser checks are not run); AC1 proves the chart's SVG renders in the page.

## Acceptance criteria
- AC1. Given the AreaChart `ComponentDoc` (entry `charts`, `playground.props` with `width: 420` and five data points), when `ComponentPage` renders, then a `.g-playground .g-preview svg` element appears and the `.g-playground .g-code code` text starts `<AreaChart`. (Reproduces the bug: today `Library.AreaChart` is undefined, so `Playground` returns `null` and `.g-playground` is absent.)
- AC2. Given the Button `ComponentDoc` (main entry), when `ComponentPage` renders, then `.g-playground .g-preview` contains a button named "Save changes".
- AC3. Given a module whose export `Wrapped` is a `forwardRef` component, when `lazyExport("e", load, "Wrapped", Missing)` renders, then the text "wrapped" appears and "missing" does not. (Every library component is a `forwardRef` object, which today's `typeof value === "function"` check turns into `missing`.)
- AC4. Given `make gallery-budget`, when it runs after this change, then it exits 0 and the printed `initial JavaScript` figure is at most 100 bytes above the figure printed before the change (Build notes 1; observed +4 on the pre-flight copy): chart libraries and the rest of the library stay out of the first load. Positive control: with the `main` loader written as `() => import("@jplimack/styles").then((module) => ({ ...module }))`, the same command fails with `initial JavaScript is 353225 bytes gzipped` (observed on the pre-flight copy: a dynamic import of the main entry pulls the whole library into the first load).

## Cases not decided here
- A component whose `entry` is not one of `ENTRY_POINTS`: impossible; `tools/manifest.ts` only accepts entries typed `EntryPoint`.
- A name missing from its entry module: `lazyExport` renders `missing`, here `NoRoot`, which returns `null` (an empty preview frame, as for any unrenderable root today).
- A module export that is a non-component object without `$$typeof` (for example a constants object): still `missing` (AC3's file keeps the existing `"not a component"` case).

## Tests to write first
- AC1 — `renders the playground for a component in the charts entry` — `apps/gallery/src/pages/component-page.test.tsx`, `describe("component page playground")`, vitest project `docs` (`make test FILTER=component-page`) — `waitFor` until `container.querySelector(".g-playground .g-preview svg")` is not `null`, then `startsWith("<AreaChart")` is `true`; fails before because `.g-playground` is never rendered for AreaChart (observed: times out after 15000 ms).
- AC2 — `still renders the playground for a component in the main entry` — same file and block — `within(preview).findByRole("button", { name: "Save changes" })` `toBeInTheDocument()`. Regression guard for the lookup change: passes before; observed failing when the loader path is taken without AC3's `lazyExport` fix.
- AC3 — `renders a forwardRef export` — `apps/gallery/src/lazy-export.test.tsx`, `describe("lazyExport")` (`make test FILTER=lazy-export`) — `findByText("wrapped")` `toBeInTheDocument()` and `queryByText("missing")` `toBeNull()`; fails before because `lazyExport` returns `missing` for an object export (observed).
- AC4 — `make gallery-budget` before (Build notes 1) and after Build note 7; the after figure minus the before figure is ≤ 100. Recorded in the report with both figures.

## Provides
- `component-page.tsx`: `const ENTRY_LOADERS: Record<"main" | EntryPoint, () => Promise<Record<string, unknown>>>` (`main` from the static `import * as Library from "@jplimack/styles"`, `charts` and `charts/financial` by dynamic import); the bare-root playground resolves its root with `lazyExport<Record<string, unknown>>(entry, ENTRY_LOADERS[entry], component.name, NoRoot)` where `entry = component.entry ?? "main"`.
- `apps/gallery/src/lazy-export.ts`: `lazyExport` accepts an export that is a function or an object carrying `$$typeof` (`forwardRef`, `memo`) (AC3); the signature is unchanged.
- Source aliases `@jplimack/styles/charts` → `packages/styles/src/charts/index.generated.ts` and `@jplimack/styles/charts/financial` → `packages/styles/src/charts/financial/index.generated.ts` in `apps/gallery/vite.config.ts`, `apps/gallery/tsconfig.json` `paths`, and the `docs` project of `vitest.config.ts`.

## Relies on
- T-0352 — `lazyExport<P extends object>(key: string, load: () => Promise<Record<string, unknown>>, name: string, missing: ComponentType<P>): LazyExoticComponent<ComponentType<P>>` from `apps/gallery/src/lazy-export.ts`, and its tests in `apps/gallery/src/lazy-export.test.tsx`.
- T-0361 — `apps/gallery/src/pages/component-page.test.tsx` with `function renderPage(slug: string)`, `FIND_TIMEOUT_MS`, `TEST_TIMEOUT_MS` and the `describe("component page playground")` block, and `Playground` already branching on `component.playgroundJsx` (this task changes only the `else` branch).

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: no hot path; AC4 guards the first load, with its before figure from Build notes 1.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/manifest.generated.json` (AreaChart and Button docs), already imported by `component-page.test.tsx`.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: T-0361 (the composed branch of `Playground` and its tests). Pre-flighted 2026-11-30 on a scratch copy of main with wave 8 (T-0353, T-0361, T-0433) applied, together with T-0363, T-0364 and T-0365: Build notes 2–7 applied verbatim; `make test FILTER=component-page` (7) and `FILTER=lazy-export` (6) passed; AC1's and AC3's before states observed; `make typecheck`, `make test` (143 files, 2583 tests) and `make gallery-budget` (147958 before, 147962 after on its own) passed; Biome reported nothing on the edited files. Defects fixed from the earlier draft: every library component is a `forwardRef` object, so `lazyExport` returned `missing` for all of them (AC1 and AC2 both failed); the `main` loader as a dynamic import put the whole library in the first load (initial JavaScript 353225 bytes), so it reuses the static `Library` namespace, which also stays (no deletion next to T-0261's import edit); the figure-equality AC was not true (+4 bytes) and is now ≤ 100; the browser AC was removed (browser checks are not run); the pitfall about a `ResizeObserver` stub in T-0361's test was wrong (`tools/test-setup.ts` provides an inert one and the SVG renders with it). Shared files: `component-page.tsx` and `component-page.test.tsx` are also edited by T-0261 (adds `DirectionProvider` to the named import, a `direction` prop, wraps `.g-preview`, passes `direction` in `renderPage`, appends a describe block); this task inserts the `EntryPoint` import after the `@jplimack/styles` named import, `ENTRY_LOADERS` after `composedPlayground`, replaces the `else` branch, and inserts its two tests before `keeps the bare-root playground for Button`; `git merge-file` against a simulated T-0261 merged both files cleanly. Executor: sonnet.

## Build notes
1. Run `make gallery-budget` and write down the printed `initial JavaScript: <n>` figure (AC4's before).
2. `apps/gallery/src/lazy-export.test.tsx`: change `import { Suspense } from "react";` to `import { forwardRef, Suspense } from "react";`. After `const Missing = () => <p>missing</p>;` add:
   ```tsx
   const Wrapped = forwardRef<HTMLParagraphElement>(function Wrapped(_props, ref) {
     return <p ref={ref}>wrapped</p>;
   });
   ```
   Directly before `it("lets a failed load reach the error boundary"`, add:
   ```tsx
     it("renders a forwardRef export", async () => {
       const Example = lazyExport("e", () => Promise.resolve({ Wrapped }), "Wrapped", Missing);
       render(
         <Suspense fallback={null}>
           <Example />
         </Suspense>,
       );
       expect(await screen.findByText("wrapped")).toBeInTheDocument();
       expect(screen.queryByText("missing")).toBeNull();
     });
   ```
   Run `make test FILTER=lazy-export` and see it fail. Then in `apps/gallery/src/lazy-export.ts` replace the line `      return { default: typeof value === "function" ? (value as ComponentType<P>) : missing };` with:
   ```ts
         // forwardRef and memo components are objects that carry `$$typeof`, not functions.
         const isComponent =
           typeof value === "function" ||
           (typeof value === "object" && value !== null && "$$typeof" in value);
         return { default: isComponent ? (value as ComponentType<P>) : missing };
   ```
3. `apps/gallery/src/pages/component-page.test.tsx`: inside `describe("component page playground", …)`, directly before `it("keeps the bare-root playground for Button", …)`, add:
   ```tsx
     it(
       "renders the playground for a component in the charts entry",
       async () => {
         const { container } = renderPage("area-chart");
         await waitFor(
           () => expect(container.querySelector(".g-playground .g-preview svg")).not.toBeNull(),
           { timeout: FIND_TIMEOUT_MS },
         );
         expect(
           container
             .querySelector(".g-playground .g-code code")
             ?.textContent?.startsWith("<AreaChart"),
         ).toBe(true);
       },
       TEST_TIMEOUT_MS,
     );

     it(
       "still renders the playground for a component in the main entry",
       async () => {
         const { container } = renderPage("button");
         const preview = container.querySelector(".g-playground .g-preview") as HTMLElement;
         expect(
           await within(preview).findByRole(
             "button",
             { name: "Save changes" },
             { timeout: FIND_TIMEOUT_MS },
           ),
         ).toBeInTheDocument();
       },
       TEST_TIMEOUT_MS,
     );
   ```
   (`waitFor` and `within` are already imported.) Run `make test FILTER=component-page` and see the charts test fail.
4. Aliases. In `apps/gallery/vite.config.ts` `resolve.alias`, directly before `{ find: /^@jplimack\/styles$/, replacement: join(stylesSrc, "index.ts") },` add:
   ```ts
         {
           find: /^@jplimack\/styles\/charts$/,
           replacement: join(stylesSrc, "charts/index.generated.ts"),
         },
         {
           find: /^@jplimack\/styles\/charts\/financial$/,
           replacement: join(stylesSrc, "charts/financial/index.generated.ts"),
         },
   ```
   In `vitest.config.ts`, in the `docs` project's `resolve.alias` array, directly before the `{ find: /^@jplimack\/styles$/, … }` entry, add:
   ```ts
               {
                 find: /^@jplimack\/styles\/charts$/,
                 replacement: join(
                   import.meta.dirname,
                   "packages/styles/src/charts/index.generated.ts",
                 ),
               },
               {
                 find: /^@jplimack\/styles\/charts\/financial$/,
                 replacement: join(
                   import.meta.dirname,
                   "packages/styles/src/charts/financial/index.generated.ts",
                 ),
               },
   ```
   In `apps/gallery/tsconfig.json` `paths`, directly before `"@jplimack/styles/brand"`, add:
   ```json
         "@jplimack/styles/charts": ["../../packages/styles/src/charts/index.generated.ts"],
         "@jplimack/styles/charts/financial": [
           "../../packages/styles/src/charts/financial/index.generated.ts"
         ],
   ```
5. `apps/gallery/src/pages/component-page.tsx`, imports: keep `import * as Library from "@jplimack/styles";`. Directly after the named `import { Badge, … } from "@jplimack/styles";` block add `import type { EntryPoint } from "@styles-src/internal/define.ts";` (`EntryPoint` is not exported from the package entry; this is where Biome sorts it).
6. Same file, directly after the closing `}` of `function composedPlayground(…)` (before `type Control =`), add:
   ```tsx

   /** Each entry point loads on demand, so chart libraries stay out of the gallery's first load. */
   const ENTRY_LOADERS: Record<"main" | EntryPoint, () => Promise<Record<string, unknown>>> = {
     // The main entry is already loaded through the static `Library` import.
     main: () => Promise.resolve({ ...Library }),
     charts: () => import("@jplimack/styles/charts").then((module) => ({ ...module })),
     "charts/financial": () =>
       import("@jplimack/styles/charts/financial").then((module) => ({ ...module })),
   };

   function NoRoot() {
     return null;
   }
   ```
   Never write `main` as `import("@jplimack/styles")`: that is AC4's positive control and breaks the budget.
7. Same file, in `Playground`: delete the three lines `const Root = (Library as unknown as Record<string, ComponentType<Record<string, unknown>>>)[`, `component.name`, `];`. In the `else` branch replace
   ```tsx
       if (!Root) return null;
       preview = createElement(Root, { ...initial, ...changed }, children);
   ```
   with
   ```tsx
       const entry = component.entry ?? "main";
       const Root = lazyExport<Record<string, unknown>>(
         entry,
         ENTRY_LOADERS[entry],
         component.name,
         NoRoot,
       );
       preview = (
         <Suspense fallback={<p className="g-meta">Loading playground…</p>}>
           {createElement(Root, { ...initial, ...changed }, children)}
         </Suspense>
       );
   ```
   Leave `code = formatJsx(component.name, changed, children);` and everything else unchanged.
8. Gates: `make typecheck`, `make test`, `make gallery-budget` (AC4: compare with Build notes 1), `make lint` (Trunk needs an unsandboxed run; when it cannot run, say so in the report).
9. Commit message: `fix: render chart playgrounds from the component's entry point`.

## Evidence
- Built by a Sonnet builder from this specification, commit d312512, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2598 passed. `make test-react18`: 2598 passed. `make gallery-budget`: 148,302 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
