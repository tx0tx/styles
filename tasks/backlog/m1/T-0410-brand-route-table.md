---
id: T-0410
title: Load every brand-book page from one loader table
kind: chore
state: draft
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
touches: [apps/gallery/src/app.tsx, apps/gallery/src/site-map.ts, apps/gallery/src/pages/brand-routes.ts, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/pages/brand-pages.tsx, apps/gallery/src/pages/brand-pages.test.tsx, apps/gallery/src/pages/brand]
reuses: [T-0406, T-0370]
profile: ""
relates_to: [T-0374]
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — the new pages need one place to register; the combined 'Icons, imagery and motion' page splits into Iconography, Imagery and Motion. Integrates with T-0370's site map (S4 edge '+ T-0051 T-0370')."
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A new brand-book page appears in the gallery's sidebar, search, routing and page tests by adding one `BRAND_PAGES` entry and one loader.

## Out of scope
- The content of the new pages beyond their rule lists: Iconography T-0411, Imagery T-0412, Motion T-0413, Layout T-0415, Applications T-0416/T-0417, Downloads T-0418.
- Moving the Overview from `/` to `/brand`: T-0374, which follows this task (it depends on it). When this task lands the Overview is still at `/`; loaders are keyed by page label, not path, so T-0374 only changes the Overview's `path` in `site-map.ts`.
- A redirect from the old `#/brand/guidelines` route: it shows the existing "Page not found" view; the gallery is private and unpublished.

## Acceptance criteria
- AC1. Given `BRAND_PAGES` (from `apps/gallery/src/site-map.ts`) and `BRAND_LOADERS` (from `apps/gallery/src/pages/brand-routes.ts`), when compared, then every `BRAND_PAGES` label has exactly one loader and every loader key is a `BRAND_PAGES` label; `BRAND_ROUTES` lists the pages in `BRAND_PAGES` order with labels `Overview, Logo, Colour, Typography, Voice and tone, Iconography, Imagery, Motion`, and no path is `/brand/guidelines`.
- AC2. Given each entry of `BRAND_ROUTES`, when `await route.load()` is rendered with `jplimack` inside `ThemeEditorProvider`, then the server HTML contains `<h1`, the client render has exactly one `h1`, and axe reports no violations.
- AC3. Given a brand whose `iconography`, `imagery` and `motion` each hold two rules, when the Iconography, Imagery and Motion pages render, then each shows a `BrandSection` titled "Rules" (ids `iconography-rules`, `imagery-rules`, `motion-rules`) listing exactly those two rules as `li` elements.
- AC4. Given `make gallery`, when the sidebar's Brand book links are followed in light and dark, then each of the eight pages renders its own `h1`, the clicked link has `aria-current="page"`, and `#/brand/guidelines` shows "Page not found". Positive control: before the change `#/brand/guidelines` shows the `h1` "Icons, imagery and motion".

## Cases not decided here
- A brand with an empty `iconography`/`imagery`/`motion` array: decided here — the "Rules" section renders an empty list; no placeholder copy.
- A page registered in `BRAND_PAGES` without a loader, or the reverse: AC1's test fails, which is the guard.
- Two `BRAND_PAGES` entries with the same label: not allowed; AC1's test asserts the labels are unique.

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (new; vitest `docs`).
- AC1 — "has one loader per brand page" (write this one first) — asserts `new Set(BRAND_PAGES.map((page) => page.label)).size` equals `BRAND_PAGES.length`, `Object.keys(BRAND_LOADERS).sort()` equals `BRAND_PAGES.map((page) => page.label).sort()`, `BRAND_ROUTES.map((route) => route.label)` equals `["Overview", "Logo", "Colour", "Typography", "Voice and tone", "Iconography", "Imagery", "Motion"]`, and `BRAND_ROUTES.some((route) => route.path === "/brand/guidelines")` is `false` — fails before the work because `./brand-routes.ts` does not exist (the import fails).
- AC2 — `describe.each(BRAND_ROUTES)("$label brand page", (route) => {})` holding "renders on the server", which asserts `renderToString(<ThemeEditorProvider><Page brand={jplimack} /></ThemeEditorProvider>)` contains `"<h1"` for `const Page = await route.load()`, and "has one h1 and no accessibility violations", which asserts `container.querySelectorAll("h1")` has length 1 and `await axeViolations(container)` equals `[]` — fails before the work because `./brand-routes.ts` does not exist. In the same step, move T-0407's AC1–AC4 tests ("colour page draws swatches with the library", "typography page uses type specimens", "logo page frames clear space and offers SVG downloads", "do and don't guidance uses the library DoDont") from `brand-pages.test.tsx` into this file unchanged, drop its `BRAND_PAGE_CASES` harness (replaced by this one), and delete `brand-pages.test.tsx`.
- AC3 — "lists each rule on the iconography, imagery and motion pages" — renders each of `BrandIconographyPage`, `BrandImageryPage`, `BrandMotionPage` with `const brand = { ...jplimack, iconography: ["A", "B"], imagery: ["C", "D"], motion: ["E", "F"] }` and asserts `Array.from(container.querySelectorAll('section[aria-labelledby="<page>-rules"] li'), (item) => item.textContent)` equals `["A", "B"]`, `["C", "D"]` and `["E", "F"]` respectively, and that `container.querySelector("#<page>-rules")?.textContent` equals `"Rules"` — fails before the work because `./brand/iconography-page.tsx` and the other two modules do not exist.
- AC4 — browser check (Build notes 8), recorded in the report with what was seen in light and in dark.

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
4. `app.tsx`: delete the `lazy` declarations of the six brand page components (`BrandOverview`, `BrandLogoPage`, `BrandColourPage`, `BrandTypographyPage`, `BrandVoicePage`, `BrandGuidelinesPage`) and every branch of `Page` that renders one of them (the Overview's branch tests `/`; the other five test their `/brand/<page>` paths). Add `import { BRAND_ROUTES } from "./pages/brand-routes.ts";` (sorted with the other imports) and, at module scope, `const BRAND_PAGE_COMPONENTS = new Map(BRAND_ROUTES.map((entry) => [entry.path, lazy(() => entry.load().then((Page) => ({ default: Page })))]));` and in `Page`, after the picker branch: `const BrandPage = BRAND_PAGE_COMPONENTS.get(route); if (BrandPage) return <BrandPage brand={brand} />;`. The sidebar already renders `BRAND_PAGES` (T-0370); do not touch it.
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
7. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-build`, `gallery-budget` (T-0437's target, present because T-0351 depends on T-0437). Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
8. Browser check: before starting the work, run `make gallery` and open http://localhost:5173/#/brand/guidelines: note that it shows the `h1` "Icons, imagery and motion" (the positive control). After the work, with `make gallery` running, click each of the eight links in the sidebar's "Brand book" group, first in light and then in dark (switch with the `ThemeToggle` in the gallery header). For each, the main column shows that page's `h1` (Iconography, Imagery and Motion show a "Rules" section listing the brand's three rules), the clicked link carries `aria-current="page"` in the Elements panel, and text stays readable on the page background in both schemes. Then open `#/brand/guidelines`: it shows "Page not found" in both schemes.
