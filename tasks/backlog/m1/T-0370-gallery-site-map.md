---
id: T-0370
title: Keep the gallery's page list in one site map module
kind: library
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0040
implements: []
depends_on: [T-0351]
awaits: []
lanes: []
touches: [apps/gallery/src/site-map.ts, apps/gallery/src/site-map.test.ts, apps/gallery/src/app.tsx, apps/gallery/src/app-nav.test.tsx]
reuses: []
profile: ""
relates_to: [T-0410]
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): the sidebar, ⌘K search and landing page all list the same pages"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "haiku" }
groomed_deps: [T-0351]
---

## Outcome
The sidebar, search palette and landing page read every non-component page, with its label and one-line description, from one module.

## Out of scope
- Moving the brand overview off `/`: T-0374 (it changes `BRAND_PAGES[0].path` to `/brand`).
- Any visible change: none; the sidebar renders the same links in the same order (AC4). No CSS changes, so no light/dark check; no browser or screenshot check is run (the owner stopped browser testing).

## Callers
- T-0372 (search palette): `DOCS_PAGES`, `EXPLORE_PAGES`, `FOUNDATION_PAGES`, `BRAND_PAGES` (path, label) and `categoryLabel` for item hints, `componentPath` for item values.
- T-0373 (collapsible sidebar): the four page lists (path, label) and `categoryLabel` for section headings, `componentPath` for links.
- T-0374 (landing page): `DOCS_PAGES` descriptions for "Start here", the other lists' descriptions, `categoryLabel` and `componentPath` for the component index.

## Acceptance criteria
- AC1. Given the four page lists, when their paths are collected, then every path is unique and starts with `/`, and every page has a non-empty `label` and a `description` ending with a full stop.
- AC2. Given `categoryLabel("data-display")` and `categoryLabel("forms")`, when called, then they return `Data display` and `Forms`.
- AC3. Given `componentPath("theme-toggle")`, when called, then it returns `/components/theme-toggle`.
- AC4. Given `App` rendered in jsdom at `#/docs/getting-started`, when the sidebar (`nav` named "Gallery") is read, then its first four `h2`s are Docs, Explore, Brand book, Foundations, the component categories follow (including "Data display"), its first fourteen links are, in order, Getting started, Using it in a project, Theming, Examples, Page recipes, MCP server, Theme picker, Overview, Logo, Colour, Typography, Voice and tone, Icons, imagery, motion, Tokens, the "Button" link's `href` is `#/components/button`, and only "Getting started" has `aria-current="page"`; at `#/theme-picker?a=1` the "Theme picker" link has `aria-current="page"`. These pass before and after the move (regression guard). Positive control for "only": the same filter finds exactly one marked link, so a sidebar that marked nothing fails it.

## Cases not decided here
None: the lists are constants written out below; `categoryLabel` is defined for every `Category`.

## Tests to write first
- AC1 — `lists every page once with a label and a description` — `apps/gallery/src/site-map.test.ts`, vitest project `docs`, `make test FILTER=site-map` — `expect(new Set(paths).size).toBe(paths.length)` (no fixed count: T-0410 adds brand pages later), and for every page `expect(page.path.startsWith("/")).toBe(true)`, `expect(page.label).not.toBe("")`, `expect(page.description.endsWith(".")).toBe(true)`; fails because `./site-map.ts` does not exist.
- AC2 — `labels categories in sentence case` — same file — `expect(categoryLabel("data-display")).toBe("Data display")` and `expect(categoryLabel("forms")).toBe("Forms")`; fails for the same reason.
- AC3 — `builds component paths` — same file — `expect(componentPath("theme-toggle")).toBe("/components/theme-toggle")`; fails for the same reason.
- AC4 — `apps/gallery/src/app-nav.test.tsx`, project `docs`, `make test FILTER=app-nav`, 3 tests: `lists the same sections and page links in the same order` (`headings.slice(0, 4)` `toEqual` the four names, `toContain("Data display")`, the first 14 link texts `toEqual(PAGE_LINKS)`, Button `href` `toBe("#/components/button")`), `marks only the current page's link` (marked link texts `toEqual(["Getting started"])`), `marks the theme picker link on a picker route with a query` (`aria-current` `toBe("page")`). Written first and run before any edit to `app.tsx`: all 3 pass on the old code (observed on the pre-flight copy) and must still pass after step 4; this is a regression guard, not a failing test.

## Provides
- `apps/gallery/src/site-map.ts`:
  - `export interface SitePage { path: string; label: string; description: string }`
  - `export const DOCS_PAGES: readonly SitePage[]`, `export const EXPLORE_PAGES: readonly SitePage[]`, `export const BRAND_PAGES: readonly SitePage[]`, `export const FOUNDATION_PAGES: readonly SitePage[]` with exactly the entries below.
  - `export function categoryLabel(category: Category): string` (moved from `app.tsx`; replaces every hyphen: `category.replaceAll("-", " ")`, then capitalises the first letter).
  - `export function componentPath(slug: string): string` returning `` `/components/${slug}` ``.

| List | path | label | description |
|---|---|---|---|
| DOCS_PAGES | `/docs/getting-started` | Getting started | Install the package, load the styles and render a first component. |
| DOCS_PAGES | `/docs/project` | Using it in a project | Pick your setup and see the exact files to create or edit. |
| DOCS_PAGES | `/docs/theming` | Theming | Change the seed colours, radius, fonts and density, or scope a theme to one region. |
| DOCS_PAGES | `/docs/examples` | Examples | Realistic compositions built only from library components, ready to copy. |
| DOCS_PAGES | `/docs/recipes` | Page recipes | Whole pages built from library components, with the code to copy. |
| DOCS_PAGES | `/docs/mcp` | MCP server | Give a coding agent the library's props, tokens, examples and voice. |
| EXPLORE_PAGES | `ROUTE` from `./theme-picker/picker-state.ts` (`/theme-picker`) | Theme picker | Compare theme directions side by side on real components. |
| FOUNDATION_PAGES | `/foundations/tokens` | Tokens | Every design token, with its light and dark value. |
| BRAND_PAGES | `/` | Overview | The story and values behind the brand. |
| BRAND_PAGES | `/brand/logo` | Logo | One mark in three versions, with SVG and PNG downloads. |
| BRAND_PAGES | `/brand/colour` | Colour | Every brand colour as a token, with light and dark values. |
| BRAND_PAGES | `/brand/typography` | Typography | Three type roles on one scale. |
| BRAND_PAGES | `/brand/voice` | Voice and tone | How the interface speaks, and the words to prefer or avoid. |
| BRAND_PAGES | `/brand/guidelines` | Icons, imagery, motion | The rules that keep icons, imagery and motion consistent. |

## Relies on
- T-0351 — `apps/gallery/src/app.tsx` in its lazy-page form (`DOCS_PAGES` with the `/docs/recipes` "Page recipes" entry, `BRAND_PAGES`, `categoryLabel`, `Navigation`, and `PICKER_ROUTE` imported from `./theme-picker/picker-state.ts`), and `App` renderable in the `docs` vitest project through the `virtual:jp-manifest` alias.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: constants only. `make gallery-budget` must still pass unchanged.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
T-0410 (brand route table, another slice) registers later brand pages as `BRAND_PAGES` entries here. Pre-flighted 2026-11-30 on a scratch copy of main with T-0351 applied: the files below were written verbatim; `make test FILTER=site-map` (3) and `FILTER=app-nav` (3) passed, the nav tests also on the old `app.tsx`; `make typecheck`, `make test` (139 files, 2533 tests, together with T-0352, T-0371, T-0432) and `make gallery-budget` passed; Biome reported no new finding (the `useExhaustiveDependencies` finding on `App`'s effect is on main already). Changes from the earlier draft: the screenshot comparison (AC4) became the jsdom test `app-nav.test.tsx`; the Explore heading list and the edits to `app.tsx` are spelled out. Parallel build: T-0371 edits `app.tsx` too (its `Page` function, its call site, and a new import line `./route-query.ts` placed before `./router.ts`); the edits here were merged with T-0371's by `git merge-file` without conflict. T-0432 edits the constants next to `DOCS_PAGES`, so it now depends on this task. Executor: haiku.

## Build notes
1. Create `apps/gallery/src/app-nav.test.tsx` with exactly:
   ```tsx
   import { ThemeProvider } from "@jplimack/styles";
   import { render, screen, within } from "@testing-library/react";
   import { afterEach, describe, expect, it } from "vitest";
   import { App } from "./app.tsx";
   import { ThemeEditorProvider } from "./theme-state.tsx";

   /** The sidebar's page links before the component categories, in order. */
   const PAGE_LINKS = [
     "Getting started",
     "Using it in a project",
     "Theming",
     "Examples",
     "Page recipes",
     "MCP server",
     "Theme picker",
     "Overview",
     "Logo",
     "Colour",
     "Typography",
     "Voice and tone",
     "Icons, imagery, motion",
     "Tokens",
   ];

   function renderAt(route: string): HTMLElement {
     window.location.hash = `#${route}`;
     render(
       <ThemeProvider>
         <ThemeEditorProvider>
           <App />
         </ThemeEditorProvider>
       </ThemeProvider>,
     );
     return screen.getByRole("navigation", { name: "Gallery" });
   }

   afterEach(() => {
     window.location.hash = "";
   });

   describe("gallery sidebar", () => {
     it("lists the same sections and page links in the same order", () => {
       const nav = renderAt("/docs/getting-started");
       const headings = within(nav)
         .getAllByRole("heading", { level: 2 })
         .map((heading) => heading.textContent);
       expect(headings.slice(0, 4)).toEqual(["Docs", "Explore", "Brand book", "Foundations"]);
       expect(headings).toContain("Data display");
       const links = within(nav).getAllByRole("link");
       expect(links.slice(0, PAGE_LINKS.length).map((link) => link.textContent)).toEqual(PAGE_LINKS);
       expect(within(nav).getByRole("link", { name: "Button" }).getAttribute("href")).toBe(
         "#/components/button",
       );
     });

     it("marks only the current page's link", () => {
       const nav = renderAt("/docs/getting-started");
       const current = within(nav)
         .getAllByRole("link")
         .filter((link) => link.getAttribute("aria-current") === "page");
       expect(current.map((link) => link.textContent)).toEqual(["Getting started"]);
     });

     it("marks the theme picker link on a picker route with a query", () => {
       const nav = renderAt("/theme-picker?a=1");
       expect(
         within(nav).getByRole("link", { name: "Theme picker" }).getAttribute("aria-current"),
       ).toBe("page");
     });
   });
   ```
   Run `make test FILTER=app-nav`: 3 pass (the guard, before any change).
2. Create `apps/gallery/src/site-map.test.ts` with exactly:
   ```ts
   import { describe, expect, it } from "vitest";
   import {
     BRAND_PAGES,
     categoryLabel,
     componentPath,
     DOCS_PAGES,
     EXPLORE_PAGES,
     FOUNDATION_PAGES,
   } from "./site-map.ts";

   describe("site map", () => {
     it("lists every page once with a label and a description", () => {
       const pages = [...DOCS_PAGES, ...EXPLORE_PAGES, ...FOUNDATION_PAGES, ...BRAND_PAGES];
       const paths = pages.map((page) => page.path);
       expect(new Set(paths).size).toBe(paths.length);
       for (const page of pages) {
         expect(page.path.startsWith("/")).toBe(true);
         expect(page.label).not.toBe("");
         expect(page.description.endsWith(".")).toBe(true);
       }
     });

     it("labels categories in sentence case", () => {
       expect(categoryLabel("data-display")).toBe("Data display");
       expect(categoryLabel("forms")).toBe("Forms");
     });

     it("builds component paths", () => {
       expect(componentPath("theme-toggle")).toBe("/components/theme-toggle");
     });
   });
   ```
   Run `make test FILTER=site-map`: it fails (`./site-map.ts` does not exist).
3. Create `apps/gallery/src/site-map.ts` with exactly:
   ```ts
   import type { Category } from "@jplimack/styles";
   import { ROUTE as PICKER_ROUTE } from "./theme-picker/picker-state.ts";

   /** One non-component gallery page, as the sidebar, search palette and landing page list it. */
   export interface SitePage {
     path: string;
     label: string;
     description: string;
   }

   export const DOCS_PAGES: readonly SitePage[] = [
     {
       path: "/docs/getting-started",
       label: "Getting started",
       description: "Install the package, load the styles and render a first component.",
     },
     {
       path: "/docs/project",
       label: "Using it in a project",
       description: "Pick your setup and see the exact files to create or edit.",
     },
     {
       path: "/docs/theming",
       label: "Theming",
       description:
         "Change the seed colours, radius, fonts and density, or scope a theme to one region.",
     },
     {
       path: "/docs/examples",
       label: "Examples",
       description: "Realistic compositions built only from library components, ready to copy.",
     },
     {
       path: "/docs/recipes",
       label: "Page recipes",
       description: "Whole pages built from library components, with the code to copy.",
     },
     {
       path: "/docs/mcp",
       label: "MCP server",
       description: "Give a coding agent the library's props, tokens, examples and voice.",
     },
   ];

   export const EXPLORE_PAGES: readonly SitePage[] = [
     {
       path: PICKER_ROUTE,
       label: "Theme picker",
       description: "Compare theme directions side by side on real components.",
     },
   ];

   export const FOUNDATION_PAGES: readonly SitePage[] = [
     {
       path: "/foundations/tokens",
       label: "Tokens",
       description: "Every design token, with its light and dark value.",
     },
   ];

   export const BRAND_PAGES: readonly SitePage[] = [
     { path: "/", label: "Overview", description: "The story and values behind the brand." },
     {
       path: "/brand/logo",
       label: "Logo",
       description: "One mark in three versions, with SVG and PNG downloads.",
     },
     {
       path: "/brand/colour",
       label: "Colour",
       description: "Every brand colour as a token, with light and dark values.",
     },
     {
       path: "/brand/typography",
       label: "Typography",
       description: "Three type roles on one scale.",
     },
     {
       path: "/brand/voice",
       label: "Voice and tone",
       description: "How the interface speaks, and the words to prefer or avoid.",
     },
     {
       path: "/brand/guidelines",
       label: "Icons, imagery, motion",
       description: "The rules that keep icons, imagery and motion consistent.",
     },
   ];

   /** A category slug as a sentence-case heading: `data-display` becomes `Data display`. */
   export function categoryLabel(category: Category): string {
     const words = category.replaceAll("-", " ");
     return words.charAt(0).toUpperCase() + words.slice(1);
   }

   /** The gallery route of one component page. */
   export function componentPath(slug: string): string {
     return `/components/${slug}`;
   }
   ```
   Run `make test FILTER=site-map`: 3 pass.
4. Edit `apps/gallery/src/app.tsx`, each edit in place, nothing else:
   - Directly after the line `import { href, useRoute } from "./router.ts";` insert:
     ```tsx
     import {
       BRAND_PAGES,
       categoryLabel,
       componentPath,
       DOCS_PAGES,
       EXPLORE_PAGES,
       FOUNDATION_PAGES,
     } from "./site-map.ts";
     ```
   - Delete the `const DOCS_PAGES = [` block (8 lines through `];`), the blank line after it, the `const BRAND_PAGES = [` block (8 lines through `];`) and the blank line after it. Leave `const brand = jplimack;` and the blank line after it in place.
   - Delete the four-line `function categoryLabel(category: string): string {` block and the blank line after it.
   - In `Navigation`, under `<h2>Explore</h2>`, replace the single hard-coded `<li>…Theme picker…</li>` (8 lines, from `<li>` to `</li>`) with:
     ```tsx
             {EXPLORE_PAGES.map((page) => (
               <li key={page.path}>
                 <a
                   href={href(page.path)}
                   aria-current={route.startsWith(page.path) ? "page" : undefined}
                 >
                   {page.label}
                 </a>
               </li>
             ))}
     ```
   - Under `<h2>Foundations</h2>`, replace the three-line `<li>` holding `<NavLink path="/foundations/tokens" label="Tokens" current={route} />` with:
     ```tsx
             {FOUNDATION_PAGES.map((page) => (
               <li key={page.path}>
                 <NavLink path={page.path} label={page.label} current={route} />
               </li>
             ))}
     ```
   - In the component links, replace ``path={`/components/${component.slug}`}`` with `path={componentPath(component.slug)}`.
   `PICKER_ROUTE` stays imported (`Page` still uses it).
5. Gates: `make test FILTER=app` (includes `app-nav` and T-0351's `app.test.tsx`), `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so in the report). Commit as `refactor: keep the gallery's page list in one site map module`.

## Evidence
- Built by a Haiku builder from this specification, commit 5594b56, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2523 passed. `make test-react18`: 2523 passed. `make gallery-budget`: 330,598 / 350,000 JS. `make test-consumers`: 3 built. `make generate-check`: pass.
