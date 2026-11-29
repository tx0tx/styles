---
id: T-0362
title: Render chart playgrounds from the component's own entry point
kind: bug
state: draft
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
touches: [apps/gallery/src/pages/component-page.tsx, apps/gallery/src/pages/component-page.test.tsx, apps/gallery/vite.config.ts, apps/gallery/tsconfig.json, vitest.config.ts]
reuses: [T-0352]
profile: ""
relates_to: []
derived_from: "Found while grooming T-0041: component-page.tsx looks roots up only in `@jplimack/styles`, so the 12 chart playgrounds (entry `charts` or `charts/financial`) render nothing"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
The playground on every chart component's page renders the chart and its controls instead of an empty section.

## Out of scope
- Composed playgrounds for charts (charts are single-part): none needed.
- Chart rendering itself: unchanged.

## Acceptance criteria
- AC1. Given the AreaChart `ComponentDoc` (entry `charts`, `playground.props` with `width: 420` and five data points), when `ComponentPage` renders, then a `.g-playground .g-preview svg` element appears and the `.g-playground .g-code code` text starts `<AreaChart`. (Reproduces the bug: today `Playground` returns `null` because `Library.AreaChart` is undefined, so `.g-playground` is absent.)
- AC2. Given the Button `ComponentDoc` (main entry), when `ComponentPage` renders, then `.g-playground .g-preview` contains a button named "Save changes".
- AC3. Given `make gallery-budget`, when it runs after this change, then it exits 0 and the printed `initial JavaScript` figure equals the figure printed before the change (Build notes 1): the entry modules load on demand, so Recharts and lightweight-charts never join the first load. Positive control: a temporary `import * as Charts from "@jplimack/styles/charts"; console.log(Charts);` at the top of `app.tsx` makes the printed figure grow (manual, reverted).
- AC4. Given the dev gallery (http://localhost:5173), when `#/components/area-chart`, `#/components/bar-chart` and `#/components/candlestick-chart` are opened in light and in dark, then each Playground section's preview frame draws its chart at full frame width with series colours that change between the schemes (the stroke's computed colour, read in DevTools, differs between light and dark, and the series stays clearly visible against the paper surface in light and the dark surface in dark), and changing AreaChart's `title` control redraws the chart with the new title.

## Cases not decided here
- A component whose `entry` is not one of `ENTRY_POINTS`: impossible; `tools/manifest.ts` only accepts entries typed `EntryPoint`.
- A name missing from its entry module: `lazyExport` renders `missing`, which here returns `null` (the section shows an empty preview frame, as for any unrenderable root today).

## Tests to write first
- AC1 — `renders the playground for a component in the charts entry` — `apps/gallery/src/pages/component-page.test.tsx` (created by T-0361; use its `renderPage(slug)`), vitest project `docs` — `await waitFor(() => expect(container.querySelector(".g-playground .g-preview svg")).not.toBeNull())` and `expect(container.querySelector(".g-playground .g-code code")?.textContent?.startsWith("<AreaChart")).toBe(true)`; fails today because `.g-playground` is never rendered for AreaChart.
- AC2 — `still renders the playground for a component in the main entry` — same file — `expect(await within(container.querySelector(".g-playground .g-preview") as HTMLElement).findByRole("button", { name: "Save changes" })).toBeInTheDocument()`. Regression guard for the lookup change: passes before, and fails if the main-entry loader is wrong.
- AC3 — `make gallery-budget` before (Build notes 1) and after; the two printed `initial JavaScript` figures must be equal; then the positive control. Regression guard: recorded in the report.
- AC4 — browser check, light and dark, recorded in the report.

## Provides
- `component-page.tsx`: `const ENTRY_LOADERS: Record<"main" | EntryPoint, () => Promise<Record<string, unknown>>>` with loaders for `@jplimack/styles`, `@jplimack/styles/charts` and `@jplimack/styles/charts/financial`; the bare-root playground resolves its root with `lazyExport(entry, ENTRY_LOADERS[entry], component.name, NoRoot)`. The static `import * as Library from "@jplimack/styles"` is removed.
- Source aliases `@jplimack/styles/charts` → `packages/styles/src/charts/index.generated.ts` and `@jplimack/styles/charts/financial` → `packages/styles/src/charts/financial/index.generated.ts` in `apps/gallery/vite.config.ts`, `apps/gallery/tsconfig.json` `paths`, and the `docs` project of `vitest.config.ts`.

## Relies on
- T-0352 — `lazyExport<P extends object>(key: string, load: () => Promise<Record<string, unknown>>, name: string, missing: ComponentType<P>): LazyExoticComponent<ComponentType<P>>`.
- T-0361 — `apps/gallery/src/pages/component-page.test.tsx` with its observer stubs and `renderPage(slug: string)` helper, and `Playground` already branching on `playgroundJsx` (this task changes only the bare-root branch).

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: no hot path; AC3 guards the first load, with its before figure from Build notes 1.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`packages/styles/manifest.generated.json` (AreaChart and Button docs), imported as in T-0361's test.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Run `make gallery-budget` and write down the printed `initial JavaScript: <n>` figure (AC3's before).
2. Open `apps/gallery/src/pages/component-page.tsx` (`Playground` and its `Library[component.name]` lookup in the bare-root branch), `apps/gallery/vite.config.ts` (alias list), `apps/gallery/tsconfig.json` (`paths`), `vitest.config.ts` (`docs` project aliases), and `packages/styles/src/internal/define.ts` (`ENTRY_POINTS`, `EntryPoint`).
3. Aliases. In `apps/gallery/vite.config.ts`, before the `^@jplimack\/styles$` entry: `{ find: /^@jplimack\/styles\/charts$/, replacement: join(stylesSrc, "charts/index.generated.ts") }` and `{ find: /^@jplimack\/styles\/charts\/financial$/, replacement: join(stylesSrc, "charts/financial/index.generated.ts") }`. In the `docs` project of `vitest.config.ts`, before the `^@jplimack\/styles$` entry: the same two regexes with `replacement: join(import.meta.dirname, "packages/styles/src/charts/index.generated.ts")` and `join(import.meta.dirname, "packages/styles/src/charts/financial/index.generated.ts")`. In `apps/gallery/tsconfig.json` `paths`: `"@jplimack/styles/charts": ["../../packages/styles/src/charts/index.generated.ts"]` and `"@jplimack/styles/charts/financial": ["../../packages/styles/src/charts/financial/index.generated.ts"]`.
4. Write the failing tests, then in `component-page.tsx` add at module level (`EntryPoint` is not exported from the package entry, so import it from source):
   ```tsx
   import type { EntryPoint } from "@styles-src/internal/define.ts";

   /** Each entry point loads on demand, so chart libraries stay out of the gallery's first load. */
   const ENTRY_LOADERS: Record<"main" | EntryPoint, () => Promise<Record<string, unknown>>> = {
     main: () => import("@jplimack/styles").then((module) => ({ ...module })),
     charts: () => import("@jplimack/styles/charts").then((module) => ({ ...module })),
     "charts/financial": () =>
       import("@jplimack/styles/charts/financial").then((module) => ({ ...module })),
   };

   function NoRoot() {
     return null;
   }
   ```
   (The spread turns the module namespace into a plain object, which `Record<string, unknown>` accepts.)
5. In the bare-root branch of `Playground`, replace the `Library` lookup and `if (!Root) return null;` with `const entry = component.entry ?? "main";` and `const Root = lazyExport<Record<string, unknown>>(entry, ENTRY_LOADERS[entry], component.name, NoRoot);`, and render `<Suspense fallback={<p className="g-meta">Loading playground…</p>}>{createElement(Root, { ...initial, ...changed }, children)}</Suspense>` inside the existing `ErrorBoundary`. Keep `if (!component.playground) return null;`. Delete `import * as Library from "@jplimack/styles";`.
6. Gates: `make typecheck`, `make test`, `make gallery-budget` (AC3), `make lint` (unsandboxed; when it cannot run, say so); then AC4 in light and dark.
7. Pitfall: Recharts needs `ResizeObserver` in jsdom; the stub T-0361 put in the test's `beforeAll` covers it. Do not add a global stub.
