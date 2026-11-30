---
id: T-0374
title: Open the gallery on a landing page that indexes everything
kind: feature
state: draft
size: S
project: styles
repos: [styles]
groups: []
part_of: E-005
decomposed_from: T-0040
implements: []
depends_on: [T-0351, T-0353, T-0370, T-0373, T-0410, T-0438]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/home-page.tsx, apps/gallery/src/pages/home-page.test.tsx, apps/gallery/src/app.tsx, apps/gallery/src/site-map.ts, apps/gallery/src/gallery.css, tools/gallery-budget.ts]
reuses: [T-0370, T-0353]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): 'gallery landing page … must follow the library's default look (warm paper, ink, Inter Tight), no marketing-hero clichés'"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
A developer opening the gallery sees, on one page, where to start and an index of every component by category.

## Out of scope
- Search (T-0372) and the sidebar (T-0373): the landing page only mentions the shortcut.
- Brand overview content: unchanged; it moves from `/` to `/brand`.
- Imagery, illustrations, gradients, glow, glass, novelty display type, oversized hero type, paired call-to-action buttons, testimonials, feature cards with icons: excluded by the owner's taste. Character comes from structure (numbered steps, ruled index) and the default type scale.

## The page (decided here)
`HomePage({ index }: { index: ManifestIndex })`, all text from the site map and the manifest index:

1. **Header** (`PageHeader` from `ui.tsx`): eyebrow `Design system`; title `JPlimack Styles`; lead `Tokens, themeable React components, charts and a brand book for JPlimack's apps, with an MCP server so coding agents build with them correctly.` Under it one `g-meta` line: `{n} components in {c} categories · Press <Kbd>⌘K</Kbd> to search`.
2. **Start here** (`Section`, id `start`): an ordered list of the first three `DOCS_PAGES` (Getting started, Using it in a project, Theming). Each row: a number `01`–`03` in the mono font with tabular figures and muted colour, the page label as a link in semibold `text-lg`, the description in muted `text-sm` below it. Rows are separated by hairline rules (`--jp-border-width`, `--jp-color-border`) top and bottom.
3. **Components** (`Section`, id `components`): one block per category that has components, in `CATEGORIES` order. Each block has a hairline rule on top, an `h3` in the sidebar's label style (uppercase, `text-xs`, semibold, `letter-spacing: 0.06em`, muted) followed by its count in mono tabular figures, and a plain list of component-name links (`text-sm`, ink colour, underline on hover only). Blocks flow in a grid `repeat(auto-fill, minmax(13rem, 1fr))` with `gap: var(--jp-space-6) var(--jp-space-8)`.
4. **Also here** (`Section`, id `more`): a two-column list (one column below 48rem) of Examples, MCP server (from `DOCS_PAGES`), Tokens (`FOUNDATION_PAGES`), Theme picker (`EXPLORE_PAGES`) and Brand book (the `BRAND_PAGES` overview, now `/brand`), each a link plus its description, rows ruled like Start here but without numbers.

Every colour, space, radius and font is a `--jp-*` token; the h1 uses the existing `.g-content h1` rule (display font, `text-4xl`), so the page inherits warm paper, ink and Inter Tight from the default theme.

## Acceptance criteria
- AC1. Given a `ManifestIndex` fixture with four components in two categories (`actions`: Button; `forms`: Input, Select, Checkbox) and no recipes, when `HomePage` renders, then it has exactly one `h1` (`JPlimack Styles`), the `.g-home__meta` text is `4 components in 2 categories · Press ⌘K to search`, the Components section's `h3`s read `Actions 1` then `Forms 3` (in `CATEGORIES` order, empty categories absent), and the `Select` link's `href` is `#/components/select`.
- AC2. Given the same fixture, when rendered with `renderToString` and on the client, then the server output is non-empty and the client render has zero axe violations.
- AC3. Given the "Start here" list, when rendered, then it has three items linking to `#/docs/getting-started`, `#/docs/project` and `#/docs/theming` with their site-map descriptions; and the Also-here list links `#/brand` for the brand book.
- AC4. Given `home-page` appended to `GALLERY_RULES.lazyChunks`, when `make gallery-budget` runs, then it exits 0 with the printed `initial JavaScript` figure equal to the one printed before the change (Build notes 1). Positive control: before `HomePage` is wired in as a lazy page the same command exits 2 (the script exits 1; make prints `Error 1` and exits 2) with `error: lazy chunk home-page was not emitted`.
- AC5. Given the dev gallery (http://localhost:5173), when `#/` is opened, then `#main`'s `h1` reads `JPlimack Styles`; when `#/brand` is opened, then the brand overview renders (its own `h1`); and the sidebar's Brand book "Overview" link's `href` is `#/brand`. Positive control: before the change `#/brand` shows the `h1` "Page not found" and `#/` shows the brand overview.
- AC6. Given the dev gallery at http://localhost:5173/#/, when the landing page is viewed in light and dark at 1280 px and 375 px wide (and with the theme picker's "apply to the whole gallery" on, one preset), then: in light the page is warm paper with ink text and in dark a dark surface with light text, with muted numbers, counts and descriptions in both; no horizontal scroll at 375 px; numbers in Start here align in one column; the index blocks line up on a grid with even rules; link colours and hover underline match the rest of the gallery; nothing on the page uses an image, gradient, shadow beyond the theme's, or a button.

## Cases not decided here
- An index with zero components: the meta line starts `0 components in 0 categories` and the Components section shows the text `No components yet.`; covered by an extra test `explains an empty index` in the same file (`expect(screen.getByText("No components yet.")).toBeInTheDocument()`).
- A category label longer than the column: wraps (CSS default); no rule needed.

## Tests to write first
All unit tests in `apps/gallery/src/pages/home-page.test.tsx`, vitest project `docs`, `make test FILTER=home-page`; each first fails on the import of `./home-page.tsx`, which does not exist.
- AC1 — `indexes components by category in catalogue order` — `expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["JPlimack Styles"])`, `expect(container.querySelector(".g-home__meta")?.textContent).toBe("4 components in 2 categories · Press ⌘K to search")`, `expect([...container.querySelectorAll("#components h3")].map((h) => h.textContent)).toEqual(["Actions 1", "Forms 3"])`, `expect(screen.getByRole("link", { name: "Select" })).toHaveAttribute("href", "#/components/select")`.
- AC2 — `renders on the server` (`expect(renderToString(<HomePage index={fixture} />)).not.toBe("")`) and `has no accessibility violations` (`expect(await axeViolations(container)).toEqual([])`, `axeViolations` from `../../../../tools/axe.ts`, as `apps/gallery/src/docs/pages.test.tsx` does).
- AC3 — `starts with the three setup guides` — the `ol.g-home__steps` links' `href`s equal `["#/docs/getting-started", "#/docs/project", "#/docs/theming"]`, each item contains `DOCS_PAGES[i].description` for `i` 0–2, and `screen.getByRole("link", { name: "Brand book" })` has `href` `#/brand`.
- AC4 — append `home-page` to `GALLERY_RULES.lazyChunks` first, run `make gallery-budget` — exits 2 (the script exits 1; make prints `Error 1` and exits 2) with `error: lazy chunk home-page was not emitted` until the page is wired in; afterwards exits 0 with the Build notes 1 figure.
- AC5 — route check in the browser before and after, recorded in the report.
- AC6 — browser check, light and dark, both widths, recorded in the report with what was looked at.

## Provides
- `apps/gallery/src/pages/home-page.tsx`: `export function HomePage({ index }: { index: ManifestIndex })`.
- Routes: `/` renders `HomePage` (lazy, AC5); the Overview entry of `BRAND_PAGES` in `site-map.ts` gets the path `/brand`, so T-0410's brand route table serves `BrandOverview` there and the sidebar links to it. The "Page not found" link text becomes `Back to the home page`.
- CSS classes in `gallery.css`: `g-home__meta`, `g-home__steps`, `g-home__index`, `g-home__category`, `g-home__count`, `g-home__links`.

## Relies on
- T-0438 — `GALLERY_RULES.lazyChunks` and `make gallery-budget`.
- T-0351 — the lazy-page pattern in `app.tsx` (`lazy(() => import(…).then((module) => ({ default: module.X })))` with `PageLoading`).
- T-0353 — `ManifestIndex` from `apps/gallery/src/manifest-index.ts` and `virtual:jp-manifest-index` in `app.tsx`.
- T-0410 — `BRAND_ROUTES` in `apps/gallery/src/pages/brand-routes.ts` (`BRAND_PAGES` joined with loaders keyed by `SitePage.label`) and `Page`'s lookup of brand pages by `BRAND_PAGES` path, so changing the Overview's path moves its route with no other routing change.
- T-0370 — `DOCS_PAGES`, `EXPLORE_PAGES`, `BRAND_PAGES`, `FOUNDATION_PAGES` (`readonly SitePage[]` with `path`, `label`, `description`), `categoryLabel(category: Category): string`, `componentPath(slug: string): string`.

## Contract
None: gallery-internal. The gallery's URL for the brand overview changes from `#/` to `#/brand`; the gallery is private and unversioned, so this is not a library breaking change.

## Measurement
- Benchmark: None: no hot path. First load: `make gallery-budget` passes unchanged (the page is lazy).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
An inline `ManifestIndex` literal in `home-page.test.tsx` (package `@jplimack/styles`, the four components in AC1 with one-sentence descriptions, `recipes: []`), and an empty one (`components: []`, `recipes: []`) for the extra case.

## Readiness
All Definition of Ready items hold.

## Build notes
1. Run `make gallery-budget` and write down the printed `initial JavaScript` figure (AC4's before). Use the `frontend-design` skill's guidance only within the decisions above; do not add elements. Read `apps/gallery/src/ui.tsx` (`PageHeader`, `Section`), `apps/gallery/src/gallery.css` (`.g-content h1/h2/h3`, `.g-nav h2` label style to mirror, `.g-meta`), `apps/gallery/src/docs/pages.test.tsx` (test pattern), and `app.tsx` (`Page`).
2. Write the test, then the page. Category heading markup: `<h3>{categoryLabel(category)} <span className="g-home__count">{items.length}</span></h3>` (the space keeps the text `Actions 1`); add `g-home__count` to the CSS with `font-family: var(--jp-font-mono); font-variant-numeric: tabular-nums;`. Links use `href(path)` from `../router.ts`. Use `Kbd` from `@jplimack/styles` in the meta line.
3. Number column: `ol.g-home__steps { list-style: none; counter-reset: step; margin: 0; padding: 0; }`, `li { counter-increment: step; display: grid; grid-template-columns: 3rem minmax(0, 1fr); column-gap: var(--jp-space-4); padding-block: var(--jp-space-4); border-block-start: var(--jp-border-width) solid var(--jp-color-border); }`, last item also `border-block-end`, `li::before { content: counter(step, decimal-leading-zero); grid-row: span 2; font-family: var(--jp-font-mono); font-variant-numeric: tabular-nums; font-size: var(--jp-text-sm); color: var(--jp-color-fg-muted); }`. The counter is decorative CSS content; the `ol` already conveys order to assistive technology.
4. Section h2s and the page h1 use the existing gallery rules; do not restyle them.
5. `app.tsx`: at module level `const HomePage = lazy(() => import("./pages/home-page.tsx").then((module) => ({ default: module.HomePage })));`; in `Page`, right after the picker branch, `if (route === "/") return <HomePage index={index} />;`. Add no `/brand` branch. In `site-map.ts` change the Overview entry's `path` from `/` to `/brand` (label and description unchanged); T-0410's `BRAND_PAGE_COMPONENTS` map is built from `BRAND_ROUTES`, so `/brand` now renders `BrandOverview`. Change the "Page not found" link text to `Back to the home page` (its `href` stays `href("/")`). Append `home-page` to `GALLERY_RULES.lazyChunks` in `tools/gallery-budget.ts`.
6. Gates: `make typecheck`, `make test`, `make gallery-budget`, `make lint` (unsandboxed; when it cannot run, say so); then AC5 and AC6. Take screenshots in light and dark at both widths and describe them in the report.
7. Pitfall: `g-eyebrow` uses `text-transform: capitalize`, which suits `Design system`; do not put the package name there.
