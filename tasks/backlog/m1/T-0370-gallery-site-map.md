---
id: T-0370
title: Keep the gallery's page list in one site map module
kind: library
state: draft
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
touches: [apps/gallery/src/site-map.ts, apps/gallery/src/site-map.test.ts, apps/gallery/src/app.tsx]
reuses: []
profile: ""
relates_to: [T-0410]
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): the sidebar, ⌘K search and landing page all list the same pages"
groomed_with: ""
source_key: ""
metadata: { executor: "haiku" }
---

## Outcome
The sidebar, search palette and landing page read every non-component page, with its label and one-line description, from one module.

## Out of scope
- Moving the brand overview off `/`: T-0374 (it changes `BRAND_PAGES[0].path` to `/brand`).
- Any visible change: none; the sidebar renders the same links in the same order.

## Callers
- T-0372 (search palette): `DOCS_PAGES`, `EXPLORE_PAGES`, `FOUNDATION_PAGES`, `BRAND_PAGES` (path, label) and `categoryLabel` for item hints, `componentPath` for item values.
- T-0373 (collapsible sidebar): the four page lists (path, label) and `categoryLabel` for section headings, `componentPath` for links.
- T-0374 (landing page): `DOCS_PAGES` descriptions for "Start here", the other lists' descriptions, `categoryLabel` and `componentPath` for the component index.

## Acceptance criteria
- AC1. Given the four page lists, when their paths are collected, then every path is unique and starts with `/`, and every page has a non-empty `label` and a `description` ending with a full stop.
- AC2. Given `categoryLabel("data-display")` and `categoryLabel("forms")`, when called, then they return `Data display` and `Forms`.
- AC3. Given `componentPath("theme-toggle")`, when called, then it returns `/components/theme-toggle`.
- AC4. Given the dev gallery (http://localhost:5173/#/docs/getting-started) after the move, when the sidebar (`nav.g-nav`) is compared with a screenshot taken before the change, in light and in dark, then it lists the same headings and links in the same order with the same labels (Docs: Getting started, Using it in a project, Theming, Examples, Page recipes, MCP server; Explore: Theme picker; Brand book: six pages; Foundations: Tokens; then the component categories), the current page's link is marked as before, and the colours follow the scheme (light: paper background, dark ink links; dark: dark background, light links). Positive control: `grep -n "DOCS_PAGES\|BRAND_PAGES\|function categoryLabel" apps/gallery/src/app.tsx` finds only import lines, while the same grep on `apps/gallery/src/site-map.ts` finds the declarations.

## Cases not decided here
None: the lists are constants written out below; `categoryLabel` is defined for every `Category`.

## Tests to write first
- AC1 — `lists every page once with a label and a description` — `apps/gallery/src/site-map.test.ts`, vitest project `docs`, `make test FILTER=site-map` — `const paths = [...DOCS_PAGES, ...EXPLORE_PAGES, ...FOUNDATION_PAGES, ...BRAND_PAGES].map((page) => page.path);` `expect(new Set(paths).size).toBe(paths.length)` (no fixed count: T-0410 adds brand pages later), and for every page `expect(page.path.startsWith("/")).toBe(true)`, `expect(page.label).not.toBe("")`, `expect(page.description.endsWith(".")).toBe(true)`; fails because `./site-map.ts` does not exist.
- AC2 — `labels categories in sentence case` — same file — `expect(categoryLabel("data-display")).toBe("Data display")` and `expect(categoryLabel("forms")).toBe("Forms")`; fails for the same reason.
- AC3 — `builds component paths` — same file — `expect(componentPath("theme-toggle")).toBe("/components/theme-toggle")`; fails for the same reason.
- AC4 — browser comparison in light and dark plus the grep, recorded in the report.

## Provides
- `apps/gallery/src/site-map.ts`:
  - `export interface SitePage { path: string; label: string; description: string }`
  - `export const DOCS_PAGES: readonly SitePage[]`, `export const EXPLORE_PAGES: readonly SitePage[]`, `export const BRAND_PAGES: readonly SitePage[]`, `export const FOUNDATION_PAGES: readonly SitePage[]` with exactly the entries below.
  - `export function categoryLabel(category: Category): string` (moved from `app.tsx`; replace every hyphen, not only the first: `category.replaceAll("-", " ")`, then capitalise the first letter).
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
- T-0351 — `app.tsx` in its lazy-page form (this task edits the same file; building on the earlier shape would conflict). Through T-0351's own dependency on T-0305, the `/docs/recipes` "Page recipes" entry is already in `DOCS_PAGES` when this task starts; the table includes it unconditionally.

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
All Definition of Ready items hold. T-0410 (brand route table, another slice) registers later brand pages as `BRAND_PAGES` entries here.

## Build notes
1. Open `apps/gallery/src/app.tsx` (`DOCS_PAGES`, `BRAND_PAGES`, `categoryLabel`, `Navigation`).
2. Before any edit, take screenshots of `nav.g-nav` at http://localhost:5173/#/docs/getting-started in light and dark (AC4's "before").
3. Write the test, then `site-map.ts` with the table's entries in table order per list; `import type { Category } from "@jplimack/styles";` and `import { ROUTE as PICKER_ROUTE } from "./theme-picker/picker-state.ts";` for the Explore entry's path. `categoryLabel` is `const words = category.replaceAll("-", " "); return words.charAt(0).toUpperCase() + words.slice(1);`.
4. In `app.tsx` delete `DOCS_PAGES`, `BRAND_PAGES` and `categoryLabel` and import them with `EXPLORE_PAGES`, `FOUNDATION_PAGES` and `componentPath` from `./site-map.ts`; render the Explore and Foundations sections by mapping `EXPLORE_PAGES` and `FOUNDATION_PAGES` instead of the hard-coded `<li>`s. Explore items keep `aria-current={route.startsWith(PICKER_ROUTE) ? "page" : undefined}`; every other list keeps `NavLink` (exact match). Component links use `componentPath(component.slug)`.
5. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so); then the AC4 comparison in light and dark.
