---
id: T-0410
title: Load every brand-book page from one loader table
kind: chore
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0351, T-0370, T-0372, T-0407]
awaits: []
lanes: []
touches: [apps/gallery/src/app.tsx, apps/gallery/src/app.test.tsx, apps/gallery/src/app-nav.test.tsx, apps/gallery/src/site-map.ts, apps/gallery/src/pages/brand-routes.ts, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/pages/brand-pages.tsx, apps/gallery/src/pages/brand-pages.test.tsx, apps/gallery/src/pages/brand]
reuses: [T-0406, T-0370]
profile: ""
relates_to: [T-0374]
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — the new pages need one place to register; the combined 'Icons, imagery and motion' page splits into Iconography, Imagery and Motion. Integrates with T-0370's site map (S4 edge '+ T-0051 T-0370')."
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0351, T-0370, T-0372, T-0407]
---

## Outcome
A new brand-book page appears in the gallery's sidebar, search, routing and page tests by adding one `BRAND_PAGES` entry and one loader.

## Out of scope
- The content of the new pages beyond their rule lists: Iconography T-0411, Imagery T-0412, Motion T-0413, Layout T-0415, Applications T-0416/T-0417, Downloads T-0418.
- Moving the Overview from `/` to `/brand`: T-0374, which follows this task (it depends on it). When this task lands the Overview is still at `/`; loaders are keyed by page label, not path, so T-0374 only changes the Overview's `path` in `site-map.ts`.
- Looking at the pages in a browser: not done (the owner stopped browser checks); AC2 and AC4 cover rendering, axe and routing.
- A redirect from the old `#/brand/guidelines` route: it shows the existing "Page not found" view; the gallery is private and unpublished.

## Acceptance criteria
- AC1. Given `BRAND_PAGES` (from `apps/gallery/src/site-map.ts`) and `BRAND_LOADERS` (from `apps/gallery/src/pages/brand-routes.ts`), when compared, then every `BRAND_PAGES` label has exactly one loader and every loader key is a `BRAND_PAGES` label; `BRAND_ROUTES` lists the pages in `BRAND_PAGES` order with labels `Overview, Logo, Colour, Typography, Voice and tone, Iconography, Imagery, Motion`, and no path is `/brand/guidelines`.
- AC2. Given each entry of `BRAND_ROUTES`, when `await route.load()` is rendered with `jplimack` inside `ThemeEditorProvider`, then the server HTML contains `<h1`, the client render has exactly one `h1`, and axe reports no violations.
- AC3. Given a brand whose `iconography`, `imagery` and `motion` each hold two rules, when the Iconography, Imagery and Motion pages render, then each shows a `BrandSection` titled "Rules" (ids `iconography-rules`, `imagery-rules`, `motion-rules`) listing exactly those two rules as `li` elements.
- AC4. Given `App` rendered at `#/brand/guidelines`, when the page settles, then the `#main` level-1 heading is "Page not found"; and at each of `#/brand/iconography`, `#/brand/imagery`, `#/brand/motion` it is "Iconography", "Imagery", "Motion". Positive control: before the change `#/brand/guidelines` renders the `h1` "Icons, imagery and motion" (the existing `PAGE_TITLES` case in `app.test.tsx`).

## Cases not decided here
- A brand with an empty `iconography`/`imagery`/`motion` array: decided here — the "Rules" section renders an empty list; no placeholder copy.
- A page registered in `BRAND_PAGES` without a loader, or the reverse: AC1's test fails, which is the guard.
- Two `BRAND_PAGES` entries with the same label: not allowed; AC1's test asserts the labels are unique.

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (new; vitest `docs`).
- AC1 — "has one loader per brand page" (write this one first) — asserts `new Set(BRAND_PAGES.map((page) => page.label)).size` equals `BRAND_PAGES.length`, `Object.keys(BRAND_LOADERS).sort()` equals `BRAND_PAGES.map((page) => page.label).sort()`, `BRAND_ROUTES.map((route) => route.label)` equals `["Overview", "Logo", "Colour", "Typography", "Voice and tone", "Iconography", "Imagery", "Motion"]`, and `BRAND_ROUTES.some((route) => route.path === "/brand/guidelines")` is `false` — fails before the work because `./brand-routes.ts` does not exist (the import fails).
- AC2 — `describe.each(BRAND_ROUTES)("$label brand page", (route) => {})` holding "renders on the server", which asserts `renderToString(<ThemeEditorProvider><Page brand={jplimack} /></ThemeEditorProvider>)` contains `"<h1"` for `const Page = await route.load()`, and "has one h1 and no accessibility violations", which asserts `container.querySelectorAll("h1")` has length 1 and `await axeViolations(container)` equals `[]` — fails before the work because `./brand-routes.ts` does not exist. In the same step, move T-0407's AC1–AC4 tests ("colour page draws swatches with the library", "typography page uses type specimens", "logo page frames clear space and offers SVG downloads", "do and don't guidance uses the library DoDont") from `brand-pages.test.tsx` into this file unchanged, drop its `BRAND_PAGE_CASES` harness (replaced by this one), and delete `brand-pages.test.tsx`.
- AC3 — "lists each rule on the iconography, imagery and motion pages" — renders each of `BrandIconographyPage`, `BrandImageryPage`, `BrandMotionPage` with `const brand = { ...jplimack, iconography: ["A", "B"], imagery: ["C", "D"], motion: ["E", "F"] }` and asserts `Array.from(container.querySelectorAll('section[aria-labelledby="<page>-rules"] li'), (item) => item.textContent)` equals `["A", "B"]`, `["C", "D"]` and `["E", "F"]` respectively, and that `container.querySelector("#<page>-rules")?.textContent` equals `"Rules"` — fails before the work because `./brand/iconography-page.tsx` and the other two modules do not exist.
- AC4 — in `apps/gallery/src/app.test.tsx` (existing; vitest `docs`, `make test FILTER=app.test`): add `"/brand/guidelines"` to the list of the existing `it.each(["/components/nope", "/docs/recipes/nope"])` test named `"shows Page not found at %s"`, which asserts the first `#main` level-1 heading's `textContent` is `"Page not found"`; and in `PAGE_TITLES` replace `["/brand/guidelines", "Icons, imagery and motion"],` with `["/brand/iconography", "Iconography"],`, `["/brand/imagery", "Imagery"],`, `["/brand/motion", "Motion"],` (the existing "renders %s with its title" test finds a level-1 heading with that name in `#main`). The not-found case fails before the work because `/brand/guidelines` renders `BrandGuidelinesPage`; the three title cases fail because those routes show "Page not found".
- Existing test kept passing — `apps/gallery/src/app-nav.test.tsx` `PAGE_LINKS` lists `"Icons, imagery, motion"`; replace that one line with the three lines `"Iconography",`, `"Imagery",`, `"Motion",` (same position).

## Provides
- `apps/gallery/src/pages/brand-routes.ts`:
  - `export type BrandPageLoader = () => Promise<ComponentType<{ brand: Brand }>>`
  - `export const BRAND_LOADERS: Readonly<Record<string, BrandPageLoader>>` — keyed by `SitePage.label` of a `BRAND_PAGES` entry (labels are unique, AC1).
  - `export interface BrandRoute extends SitePage { load: BrandPageLoader }`
  - `export const BRAND_ROUTES: readonly BrandRoute[]` — `BRAND_PAGES` joined with their loaders, in `BRAND_PAGES` order.
  Registering a later page = one `SitePage` in `BRAND_PAGES` (`site-map.ts`) + one `BRAND_LOADERS` entry keyed by that page's label.
- `apps/gallery/src/pages/brand-routes.test.tsx`: the harness that renders every `BRAND_ROUTES` entry (AC2).
- `BRAND_PAGES` in `site-map.ts`: the `/brand/guidelines` entry is replaced by `/brand/iconography` ("Iconography", "Icon grid, stroke, sizes and colour, and every icon the components draw."), `/brand/imagery` ("Imagery", "Frame ratios and how to compose images."), `/brand/motion` ("Motion", "Duration and easing tokens, played live, and what reduced motion does.").
- Page modules `apps/gallery/src/pages/brand/iconography-page.tsx` (`export function BrandIconographyPage({ brand }: { brand: Brand })`, return type inferred), `imagery-page.tsx` (`export function BrandImageryPage({ brand }: { brand: Brand })`), `motion-page.tsx` (`export function BrandMotionPage({ brand }: { brand: Brand })`), each with a `BrandSection id="<page>-rules" title="Rules"`.
- `BrandGuidelinesPage` is removed.

## Relies on
- T-0372 — its edits to `apps/gallery/src/app.tsx` (search palette wiring), which this task's routing change builds on.
- T-0407 — brand pages built with `BrandSection`, and `apps/gallery/src/pages/brand-pages.test.tsx` whose assertions move here.
- T-0351 — `app.tsx` loads every page through `React.lazy` inside `<Suspense fallback={<PageLoading />}>` within `ErrorBoundary`; this task replaces the brand pages' `lazy` declarations with ones built from `BRAND_ROUTES`.
- T-0370 — `apps/gallery/src/site-map.ts` with `export interface SitePage { path: string; label: string; description: string }` and `export const BRAND_PAGES: readonly SitePage[]`, which the sidebar (and T-0372/T-0374) render.
- T-0406 — `BrandSection` (`id`, `title`) from `@jplimack/styles`.

## Contract
None: gallery-internal (private app).

## Measurement
- Benchmark: None: three small page chunks; `make gallery-budget` (T-0437's target, reached through T-0351) must still pass.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`jplimack` (`@styles-src/brand/jplimack.ts`) and an inline variant with two rules per list (AC3).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 9 (T-0372, T-0434, T-0261, T-0362 to T-0365), alone and merged with T-0373: the build notes were applied as written; `make typecheck`, `make test` (all suites) and `make gallery-budget` passed (`initial JavaScript` 148302 before, 148578 after this task alone). The merge with T-0373 is described in Build notes step 4. Exemplar: `apps/gallery/src/docs/recipe-routes.ts` (a route table of lazy loaders).

## Build notes
1. Open `apps/gallery/src/app.tsx` (after T-0351 and T-0370: lazy page declarations, `Page`), `apps/gallery/src/site-map.ts` (`BRAND_PAGES`), `apps/gallery/src/pages/brand-pages.tsx` (`BrandGuidelinesPage`), `apps/gallery/src/pages/brand-pages.test.tsx` (T-0407).
2. `site-map.ts`: replace the `/brand/guidelines` entry with the three entries in Provides, in that order, keeping the rest unchanged.
3. Create `apps/gallery/src/pages/brand-routes.ts`:
   ```ts
   import type { Brand } from "@jplimack/styles/brand";
   import type { ComponentType } from "react";
   import { BRAND_PAGES, type SitePage } from "../site-map.ts";

   export type BrandPageLoader = () => Promise<ComponentType<{ brand: Brand }>>;

   const pages = () => import("./brand-pages.tsx");

   /** One loader per BRAND_PAGES label (labels do not move when a path does). app.tsx wraps each in React.lazy; tests await them directly. */
   export const BRAND_LOADERS: Readonly<Record<string, BrandPageLoader>> = {
     Overview: () => pages().then((module) => module.BrandOverview),
     Logo: () => pages().then((module) => module.BrandLogoPage),
     Colour: () => pages().then((module) => module.BrandColourPage),
     Typography: () => pages().then((module) => module.BrandTypographyPage),
     "Voice and tone": () => pages().then((module) => module.BrandVoicePage),
     Iconography: () =>
       import("./brand/iconography-page.tsx").then((module) => module.BrandIconographyPage),
     Imagery: () => import("./brand/imagery-page.tsx").then((module) => module.BrandImageryPage),
     Motion: () => import("./brand/motion-page.tsx").then((module) => module.BrandMotionPage),
   };

   export interface BrandRoute extends SitePage {
     load: BrandPageLoader;
   }

   export const BRAND_ROUTES: readonly BrandRoute[] = BRAND_PAGES.flatMap((page) => {
     const load = BRAND_LOADERS[page.label];
     return load ? [{ ...page, load }] : [];
   });
   ```
4. `app.tsx`: delete the six `lazy` declarations of the brand page components (`BrandColourPage`, `BrandGuidelinesPage`, `BrandLogoPage`, `BrandOverview`, `BrandTypographyPage`, `BrandVoicePage`) and the six lines of `Page` that render them (`if (path === "/") return <BrandOverview brand={brand} />;` through `if (path === "/brand/guidelines") return <BrandGuidelinesPage brand={brand} />;`, right after the picker line). Insert `import { BRAND_ROUTES } from "./pages/brand-routes.ts";` directly above `import { routeQuery } from "./route-query.ts";`. Insert directly above `const ComponentRoute = lazy(`:
   ```tsx
   const BRAND_PAGE_COMPONENTS = new Map(
     BRAND_ROUTES.map((entry) => [
       entry.path,
       lazy(() => entry.load().then((Page) => ({ default: Page }))),
     ]),
   );
   ```
   In `Page`, in place of the six deleted lines (after `if (path.startsWith(PICKER_ROUTE)) return <ThemePickerPage route={route} />;`): `const BrandPage = BRAND_PAGE_COMPONENTS.get(path);` and `if (BrandPage) return <BrandPage brand={brand} />;`. Key by `path` (the route without its `?query`), as every other branch of `Page` does, never by `route`. The sidebar already renders `BRAND_PAGES` (T-0370, moved to `navigation.tsx` by T-0373); do not touch it. Merge with T-0373 (parallel): T-0373 replaces the `import type { ComponentSummary } from "./manifest-index.ts";` line just above your new import with `import { Navigation } from "./navigation.tsx";`, so `git merge-file` reports one conflict there; the resolved lines are `import { Navigation } from "./navigation.tsx";`, `import { BRAND_ROUTES } from "./pages/brand-routes.ts";`, `import { routeQuery } from "./route-query.ts";` (no `ComponentSummary` import). Every other hunk of both tasks merges cleanly.
5. Create the three page files. Each: `import { BrandSection } from "@jplimack/styles"; import type { Brand } from "@jplimack/styles/brand"; import { PageHeader } from "../../ui.tsx";` and, for Iconography:
   ```tsx
   export function BrandIconographyPage({ brand }: { brand: Brand }) {
     return (
       <article>
         <PageHeader eyebrow="Brand book" title="Iconography" lead="Line icons that take the colour and size of the text around them." />
         <BrandSection id="iconography-rules" title="Rules">
           <ul className="g-list">{brand.iconography.map((rule) => <li key={rule}>{rule}</li>)}</ul>
         </BrandSection>
       </article>
     );
   }
   ```
   Imagery: title "Imagery", lead "Real product and real data, cropped tight.", field `brand.imagery`, id `imagery-rules`. Motion: title "Motion", lead "Short, purposeful and always optional.", field `brand.motion`, id `motion-rules`.
6. Delete `BrandGuidelinesPage` from brand-pages.tsx; move the tests (step "Tests to write first", AC2) and delete `brand-pages.test.tsx`.
7. Edit `app.test.tsx` and `app-nav.test.tsx` as in Tests to write first (AC4 and the existing-test line).
8. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-build`, `gallery-budget`. Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run. No browser check.

## Evidence
- Built by a Sonnet builder from this specification, commit 7444088, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2633 passed. `make test-react18`: 2633 passed. `make pack-check`: pass. `make test-consumers`: 3 built. `make gallery-budget`: 151,309 / 160,000 JS. `make generate-check`: pass.
