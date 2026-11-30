---
id: T-0374
title: Open the gallery on a landing page that indexes everything
kind: feature
state: done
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
touches: [apps/gallery/src/pages/home-page.tsx, apps/gallery/src/pages/home-page.test.tsx, apps/gallery/src/app.tsx, apps/gallery/src/app.test.tsx, apps/gallery/src/app-brand.test.tsx, apps/gallery/src/app-nav.test.tsx, apps/gallery/src/site-map.ts, apps/gallery/src/gallery.css, tools/gallery-budget.ts]
reuses: [T-0370, T-0353]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0040-gallery-navigation.md (draft): 'gallery landing page … must follow the library's default look (warm paper, ink, Inter Tight), no marketing-hero clichés'"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0351, T-0353, T-0370, T-0373, T-0410, T-0438]
---

## Outcome
A developer opening the gallery sees, on one page, where to start and an index of every component by category.

## Out of scope
- Search (T-0372) and the sidebar (T-0373): the landing page only mentions the shortcut.
- Brand overview content: unchanged; it moves from `/` to `/brand`.
- Imagery, illustrations, gradients, glow, glass, novelty display type, oversized hero type, paired call-to-action buttons, testimonials, feature cards with icons: excluded by the owner's taste. Character comes from structure (numbered steps, ruled index) and the default type scale.
- Looking at the page in a browser: not done (the owner stopped browser checks); AC1–AC3 and AC5 cover content, accessibility and routing, and the CSS in Build notes step 6 is written out in full.

## The page (decided here)
`HomePage({ index, brandName }: { index: ManifestIndex; brandName: string })`, all text from the site map and the manifest index. `app.tsx` passes `brand.name`, the same name the sidebar logo and the document title use, so a gallery started with another brand (`make gallery BRAND=…`) names that brand.

1. **Header** (`PageHeader` from `ui.tsx`): eyebrow `Design system`; title `{brandName} Styles`; lead `Tokens, themeable React components, charts and a brand book, with an MCP server so coding agents build with them correctly.` Under it one `p.g-meta.g-home__meta`: `{n} components in {c} categories · Press <Kbd>⌘K</Kbd> to search`.
2. **Start here** (`Section`, id `start`, title "Start here"): an `ol.g-home__steps` of the first three `DOCS_PAGES` (Getting started, Using it in a project, Theming). Each item: the label as a link (`text-lg`, semibold) and the description in a muted `text-sm` paragraph; a CSS counter draws `01`–`03` in the mono font with tabular figures, muted. Items are ruled with hairlines (`--jp-border-width`, `--jp-color-border`) top and bottom.
3. **Components** (`Section`, id `components`, title "Components"): one `div.g-home__category` per category that has components, in `CATEGORIES` order, inside a `div.g-home__index` grid (`repeat(auto-fill, minmax(13rem, 1fr))`, `gap: var(--jp-space-6) var(--jp-space-8)`). Each has a hairline rule on top, an `h3` in the sidebar's label style (uppercase, `text-xs`, semibold, `letter-spacing: 0.06em`, muted) holding the category label, a space and its count in a `span.g-home__count` (mono, tabular figures), then a `ul.g-home__links` of component-name links (`text-sm`, ink colour, underline on hover only). With no components it shows the paragraph `No components yet.` instead of the grid.
4. **Also here** (`Section`, id `more`, title "Also here"): a `ul.g-home__more`, two columns (one below 48rem), of Examples and MCP server (`DOCS_PAGES`), Tokens (`FOUNDATION_PAGES`), Theme picker (`EXPLORE_PAGES`) and Brand book (the `BRAND_PAGES` Overview entry with the label `Brand book`, now at `/brand`), each a link plus its description, ruled like Start here but without numbers.

Every colour, space, radius and font is a `--jp-*` token; the h1 uses the existing `.g-content h1` rule, so the page inherits warm paper, ink and Inter Tight from the default theme.

## Acceptance criteria
- AC1. Given a `ManifestIndex` fixture with four components in two categories (`actions`: Button; `forms`: Input, Select, Checkbox) and no recipes, when `<HomePage index={fixture} brandName="JPlimack" />` renders, then it has exactly one `h1` (`JPlimack Styles`), the `.g-home__meta` text is `4 components in 2 categories · Press ⌘K to search`, the Components section's `h3`s read `Actions 1` then `Forms 3` (in `CATEGORIES` order, empty categories absent), and the `Select` link's `href` is `#/components/select`.
- AC2. Given the same fixture, when rendered with `renderToString` and on the client, then the server output is non-empty and the client render has zero axe violations.
- AC3. Given the "Start here" list, when rendered, then it has three items linking to `#/docs/getting-started`, `#/docs/project` and `#/docs/theming`, each containing its site-map description; and the link named "Brand book" has `href` `#/brand`.
- AC4. Given `home-page` appended to `GALLERY_RULES.lazyChunks`, when `make gallery-budget` runs, then it exits 0. Positive control: before `HomePage` is wired in as a lazy page the same command exits 2 (the script exits 1; make prints `Error 1`) with `error: lazy chunk home-page was not emitted`.
- AC5. Given `App`, when it renders at `#/`, then `#main`'s level-1 heading is `JPlimack Styles`; at `#/brand` it is the brand overview's `JPlimack`; with an injected brand (`app-brand.test.tsx`) `#/brand` shows that brand's tagline; and the sidebar's Brand book "Overview" link has `href` `#/brand`. Positive control: before the change `#/brand` shows "Page not found" and the Overview link's `href` is `#/`.
- AC6. Given an index with zero components, when `HomePage` renders, then the meta line reads `0 components in 0 categories · Press ⌘K to search` and the Components section shows `No components yet.`.

## Cases not decided here
- A category label longer than the column: wraps (CSS default); no rule needed.
- The old `#/` bookmark of the brand overview: now opens the landing page, whose "Brand book" link leads to `#/brand`; no redirect (the gallery is private and unpublished).

## Tests to write first
- AC1, AC2, AC3, AC6 in `apps/gallery/src/pages/home-page.test.tsx` (new; vitest `docs`, `make test FILTER=home-page`), whose full content is in Build notes step 3; each fails before the work on the import of `./home-page.tsx`, which does not exist.
  - AC1 — "indexes components by category in catalogue order" (write this one first) — asserts the level-1 heading texts equal `["JPlimack Styles"]`, `.g-home__meta` text equals `"4 components in 2 categories · Press ⌘K to search"`, the texts of `section[aria-labelledby="components"] h3` equal `["Actions 1", "Forms 3"]` (`Section` puts the id on its `h2`, so the section is found by `aria-labelledby`), and the link named "Select" has `href` `"#/components/select"`.
  - AC2 — "renders on the server" (`renderToString(…)` is not `""`) and "has no accessibility violations" (`await axeViolations(container)` equals `[]`, `axeViolations` from `../../../../tools/axe.ts`).
  - AC3 — "starts with the three setup guides" — the `href`s of the links in `ol.g-home__steps li` equal `["#/docs/getting-started", "#/docs/project", "#/docs/theming"]`, item `i`'s text contains `DOCS_PAGES[i]?.description`, and the link named "Brand book" has `href` `"#/brand"`.
  - AC6 — "explains an empty index" — `.g-home__meta` text equals `"0 components in 0 categories · Press ⌘K to search"` and `screen.getByText("No components yet.")` is in the document.
- AC4 — no new test: append `"home-page"` to `GALLERY_RULES.lazyChunks` first and run `make -o node_modules/.install-stamp gallery-budget`; it exits 2 with `error: lazy chunk home-page was not emitted`; after Build notes step 5 it exits 0.
- AC5 — edits to three existing tests (Build notes step 4), each failing before the work:
  - `apps/gallery/src/app.test.tsx` `PAGE_TITLES`: replace `["/", "JPlimack"],` with `["/", "JPlimack Styles"],` and `["/brand", "JPlimack"],` — the existing "renders %s with its title" test finds a level-1 heading with that exact name in `#main`; before the work `/` shows the overview (name `JPlimack`, not `JPlimack Styles`) and `/brand` shows "Page not found".
  - `apps/gallery/src/app-brand.test.tsx` "names the sidebar link and the tab after the brand and shows its tagline": change `renderAt("/")` to `renderAt("/brand")` — before the work `/brand` is "Page not found", so the tagline "Tools that fit the job." is not found.
  - `apps/gallery/src/app-nav.test.tsx`: a new test "links the brand overview at /brand" that renders at `/brand/logo` (the current page's section is open; the brand section is otherwise collapsed since T-0373) and asserts the nav link named "Overview" has `href` `"#/brand"` — fails before the work with `expected '#/' to be '#/brand'`.

## Provides
- `apps/gallery/src/pages/home-page.tsx`: `export function HomePage({ index, brandName }: { index: ManifestIndex; brandName: string })`.
- Routes: `/` renders `HomePage` (lazy, chunk `home-page`); the Overview entry of `BRAND_PAGES` in `site-map.ts` gets the path `/brand`, so T-0410's brand route table serves `BrandOverview` there and the sidebar links to it. The "Page not found" link text becomes `Back to the home page`.
- CSS classes in `gallery.css`: `g-home__meta`, `g-home__steps`, `g-home__index`, `g-home__category`, `g-home__count`, `g-home__links`, `g-home__more`.

## Relies on
- T-0438 — `GALLERY_RULES.lazyChunks` in `tools/gallery-budget.ts` and `make gallery-budget`.
- T-0351 — the lazy-page pattern in `app.tsx` (`lazy(() => import(…).then((module) => ({ default: module.X })))` inside `<Suspense fallback={<PageLoading />}>`).
- T-0353 — `ManifestIndex` from `apps/gallery/src/manifest-index.ts` and `index` from `virtual:jp-manifest-index` in `app.tsx`.
- T-0373 — the collapsible sidebar in `navigation.tsx` (sections closed unless stored open or holding the current page) and its edits to `app.tsx`, which this task's edits sit on.
- T-0410 — `BRAND_ROUTES` in `apps/gallery/src/pages/brand-routes.ts` and `Page`'s `BRAND_PAGE_COMPONENTS.get(path)` lookup, so changing the Overview's path moves its route with no other routing change.
- T-0370 — `DOCS_PAGES`, `EXPLORE_PAGES`, `BRAND_PAGES`, `FOUNDATION_PAGES` (`readonly SitePage[]` with `path`, `label`, `description`), `categoryLabel(category: Category): string`, `componentPath(slug: string): string`.

## Contract
None: gallery-internal. The gallery's URL for the brand overview changes from `#/` to `#/brand`; the gallery is private and unversioned, so this is not a library breaking change.

## Measurement
- Benchmark: None: no hot path. First load: `make gallery-budget` passes (AC4); the page is lazy, so `initial JavaScript` grows only by the lazy declaration (pre-flight: 151280 before, 151348 after this task alone, budget 160000).
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Inline `ManifestIndex` literals in `home-page.test.tsx`: `fixture` (package `@jplimack/styles`, the four components of AC1 with one-sentence descriptions, `recipes: []`) and `empty` (`components: []`, `recipes: []`).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Pre-flighted 2026-11-30 in a scratch copy of main plus wave 10 (T-0373, T-0410, T-0435, T-0366), merged with T-0411, T-0412, T-0413 and T-0415 built in parallel: the build notes were applied as written; `make typecheck`, `make test` (all suites), `make gallery-budget` and `make lint` (after `make fmt`) passed, and every "before" failure above was observed. Corrected here: the AC1 selector (`#components` is the `h2`, not the section); `Page` matches `path`, never `route` (a query string would hide the page); `app.test.tsx` and `app-brand.test.tsx` assumed the overview at `/`; AC4's "initial JavaScript unchanged" was false (+68 bytes); the two browser criteria became AC5 (routing, in existing app tests) and AC6 (the empty index, formerly an extra case); `brandName` replaces a hard-coded "JPlimack" so an injected brand is named. Shared files with T-0415 (parallel): `site-map.ts`, `app.test.tsx`, `app-nav.test.tsx` and `gallery.css` change at different lines, and `git merge-file` merges them cleanly. Exemplar: `apps/gallery/src/docs/getting-started-page.tsx` (a docs page built from `PageHeader` and `Section`).

## Build notes
1. Run `make -o node_modules/.install-stamp gallery-budget` and write down the printed `initial JavaScript` figure for the report. Read `apps/gallery/src/ui.tsx` (`PageHeader`, `Section`: its `id` goes on the `h2`, and the `section` gets `aria-labelledby`), the `.g-nav h2` rule in `apps/gallery/src/gallery.css` (the label style the category headings copy), `apps/gallery/src/docs/pages.test.tsx` (test pattern) and `Page` in `apps/gallery/src/app.tsx`. Use the `frontend-design` skill's guidance only within the decisions above; do not add elements.
2. AC4 positive control: in `tools/gallery-budget.ts` add `    "home-page",` directly after `    "search-palette",` (the last `lazyChunks` entry), run `make -o node_modules/.install-stamp gallery-budget`, and see it fail with `error: lazy chunk home-page was not emitted`.
3. Create `apps/gallery/src/pages/home-page.test.tsx` and run `make -o node_modules/.install-stamp test FILTER=home-page` (fails: import):
   ```tsx
   import { render, screen } from "@testing-library/react";
   import { renderToString } from "react-dom/server";
   import { describe, expect, it } from "vitest";
   import { axeViolations } from "../../../../tools/axe.ts";
   import type { ManifestIndex } from "../manifest-index.ts";
   import { DOCS_PAGES } from "../site-map.ts";
   import { HomePage } from "./home-page.tsx";

   const fixture: ManifestIndex = {
     package: "@jplimack/styles",
     components: [
       { slug: "button", name: "Button", category: "actions", description: "Starts an action." },
       { slug: "input", name: "Input", category: "forms", description: "Takes one line of text." },
       { slug: "select", name: "Select", category: "forms", description: "Picks one option." },
       { slug: "checkbox", name: "Checkbox", category: "forms", description: "Turns a choice on." },
     ],
     recipes: [],
   };

   const empty: ManifestIndex = { package: "@jplimack/styles", components: [], recipes: [] };

   describe("home page", () => {
     it("indexes components by category in catalogue order", () => {
       const { container } = render(<HomePage index={fixture} brandName="JPlimack" />);
       expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual([
         "JPlimack Styles",
       ]);
       expect(container.querySelector(".g-home__meta")?.textContent).toBe(
         "4 components in 2 categories · Press ⌘K to search",
       );
       expect(
         Array.from(
           container.querySelectorAll('section[aria-labelledby="components"] h3'),
           (h) => h.textContent,
         ),
       ).toEqual(["Actions 1", "Forms 3"]);
       expect(screen.getByRole("link", { name: "Select" })).toHaveAttribute(
         "href",
         "#/components/select",
       );
     });

     it("renders on the server", () => {
       expect(renderToString(<HomePage index={fixture} brandName="JPlimack" />)).not.toBe("");
     });

     it("has no accessibility violations", async () => {
       const { container } = render(<HomePage index={fixture} brandName="JPlimack" />);
       expect(await axeViolations(container)).toEqual([]);
     });

     it("starts with the three setup guides", () => {
       const { container } = render(<HomePage index={fixture} brandName="JPlimack" />);
       const items = Array.from(container.querySelectorAll("ol.g-home__steps li"));
       expect(items.map((item) => item.querySelector("a")?.getAttribute("href"))).toEqual([
         "#/docs/getting-started",
         "#/docs/project",
         "#/docs/theming",
       ]);
       items.forEach((item, i) => {
         expect(item.textContent).toContain(DOCS_PAGES[i]?.description);
       });
       expect(screen.getByRole("link", { name: "Brand book" })).toHaveAttribute("href", "#/brand");
     });

     it("explains an empty index", () => {
       const { container } = render(<HomePage index={empty} brandName="JPlimack" />);
       expect(container.querySelector(".g-home__meta")?.textContent).toBe(
         "0 components in 0 categories · Press ⌘K to search",
       );
       expect(screen.getByText("No components yet.")).toBeInTheDocument();
     });
   });
   ```
4. Edit the existing tests (AC5), nothing else in them changed:
   - `apps/gallery/src/app.test.tsx`: replace the line `  ["/", "JPlimack"],` with the two lines `  ["/", "JPlimack Styles"],` and `  ["/brand", "JPlimack"],`.
   - `apps/gallery/src/app-brand.test.tsx`: in "names the sidebar link and the tab after the brand and shows its tagline", replace `const main = renderAt("/");` with `const main = renderAt("/brand");`.
   - `apps/gallery/src/app-nav.test.tsx`: insert after the last test of `describe("gallery sidebar")` ("marks the theme picker link on a picker route with a query"), before the closing `});` of the `describe`:
   ```tsx

     it("links the brand overview at /brand", () => {
       const nav = renderAt("/brand/logo");
       expect(within(nav).getByRole("link", { name: "Overview" }).getAttribute("href")).toBe(
         "#/brand",
       );
     });
   ```
   Run `make -o node_modules/.install-stamp test` with `FILTER=app.test`, then `FILTER=app-brand`, then `FILTER=app-nav`, and see the four new or changed cases fail as described in Tests to write first (T-0415, in parallel, adds lines after `["/brand/motion", "Motion"],` and `"Motion",`; leave those regions alone).
5. Create `apps/gallery/src/pages/home-page.tsx`:
   ```tsx
   import { CATEGORIES, Kbd } from "@jplimack/styles";
   import type { ManifestIndex } from "../manifest-index.ts";
   import { href } from "../router.ts";
   import {
     BRAND_PAGES,
     categoryLabel,
     componentPath,
     DOCS_PAGES,
     EXPLORE_PAGES,
     FOUNDATION_PAGES,
     type SitePage,
   } from "../site-map.ts";
   import { PageHeader, Section } from "../ui.tsx";

   const START_HERE = DOCS_PAGES.slice(0, 3);

   function docsPage(label: string): SitePage[] {
     return DOCS_PAGES.filter((page) => page.label === label);
   }

   const ALSO_HERE: SitePage[] = [
     ...docsPage("Examples"),
     ...docsPage("MCP server"),
     ...FOUNDATION_PAGES.filter((page) => page.label === "Tokens"),
     ...EXPLORE_PAGES.filter((page) => page.label === "Theme picker"),
     ...BRAND_PAGES.filter((page) => page.label === "Overview").map((page) => ({
       ...page,
       label: "Brand book",
     })),
   ];

   export function HomePage({ index, brandName }: { index: ManifestIndex; brandName: string }) {
     const groups = CATEGORIES.flatMap((category) => {
       const items = index.components.filter((component) => component.category === category);
       return items.length > 0 ? [{ category, items }] : [];
     });
     return (
       <article>
         <PageHeader
           eyebrow="Design system"
           title={`${brandName} Styles`}
           lead="Tokens, themeable React components, charts and a brand book, with an MCP server so coding agents build with them correctly."
         />
         <p className="g-meta g-home__meta">
           {index.components.length} components in {groups.length} categories · Press <Kbd>⌘K</Kbd> to
           search
         </p>
         <Section title="Start here" id="start">
           <ol className="g-home__steps">
             {START_HERE.map((page) => (
               <li key={page.path}>
                 <a href={href(page.path)}>{page.label}</a>
                 <p>{page.description}</p>
               </li>
             ))}
           </ol>
         </Section>
         <Section title="Components" id="components">
           {groups.length === 0 ? (
             <p>No components yet.</p>
           ) : (
             <div className="g-home__index">
               {groups.map(({ category, items }) => (
                 <div key={category} className="g-home__category">
                   <h3>
                     {categoryLabel(category)} <span className="g-home__count">{items.length}</span>
                   </h3>
                   <ul className="g-home__links">
                     {items.map((component) => (
                       <li key={component.slug}>
                         <a href={href(componentPath(component.slug))}>{component.name}</a>
                       </li>
                     ))}
                   </ul>
                 </div>
               ))}
             </div>
           )}
         </Section>
         <Section title="Also here" id="more">
           <ul className="g-home__more">
             {ALSO_HERE.map((page) => (
               <li key={page.path}>
                 <a href={href(page.path)}>{page.label}</a>
                 <p>{page.description}</p>
               </li>
             ))}
           </ul>
         </Section>
       </article>
     );
   }
   ```
   Then wire it up:
   - `apps/gallery/src/app.tsx`: insert directly above `const TokensPage = lazy(`:
     ```tsx
     const HomePage = lazy(() =>
       import("./pages/home-page.tsx").then((module) => ({ default: module.HomePage })),
     );
     ```
     In `Page`, insert directly after `  if (path.startsWith(PICKER_ROUTE)) return <ThemePickerPage route={route} />;` the line `  if (path === "/") return <HomePage index={index} brandName={brand.name} />;` (match `path`, as every other branch does). Add no `/brand` branch. In the "Page not found" view replace `Back to the overview</a>` with `Back to the home page</a>` (its `href` stays `href("/")`).
   - `apps/gallery/src/site-map.ts`: in `BRAND_PAGES` replace `  { path: "/", label: "Overview", description: "The story and values behind the brand." },` with `  { path: "/brand", label: "Overview", description: "The story and values behind the brand." },`. T-0410's `BRAND_PAGE_COMPONENTS` map is built from `BRAND_ROUTES`, so `/brand` now renders `BrandOverview`. (T-0415, in parallel, inserts a page after the Motion entry.)
6. CSS: append the following at the very end of `apps/gallery/src/gallery.css`, after the `.g-search__hint { … }` rule, with one blank line before it. The parallel brand-page tasks insert inside the `/* Brand book */` block, not at the end. `g-eyebrow` uses `text-transform: capitalize`, which suits `Design system`; do not put the package name there.
   ```css
   /* Home */
   .g-home__steps,
   .g-home__more,
   .g-home__links {
     margin: 0;
     padding: 0;
     list-style: none;
   }

   .g-home__steps {
     counter-reset: step;
   }

   .g-home__steps li,
   .g-home__more li {
     padding-block: var(--jp-space-4);
     border-block-start: var(--jp-border-width) solid var(--jp-color-border);
   }

   .g-home__steps li:last-child,
   .g-home__more li:last-child {
     border-block-end: var(--jp-border-width) solid var(--jp-color-border);
   }

   .g-home__steps li {
     display: grid;
     grid-template-columns: 3rem minmax(0, 1fr);
     column-gap: var(--jp-space-4);
     counter-increment: step;
   }

   .g-home__steps li::before {
     grid-row: span 2;
     color: var(--jp-color-fg-muted);
     content: counter(step, decimal-leading-zero);
     font-family: var(--jp-font-mono);
     font-size: var(--jp-text-sm);
     font-variant-numeric: tabular-nums;
   }

   .g-home__steps a,
   .g-home__more a {
     font-size: var(--jp-text-lg);
     font-weight: var(--jp-weight-semibold);
   }

   .g-home__steps p,
   .g-home__more p {
     margin: 0;
     color: var(--jp-color-fg-muted);
     font-size: var(--jp-text-sm);
   }

   .g-home__more {
     display: grid;
     grid-template-columns: repeat(2, minmax(0, 1fr));
     column-gap: var(--jp-space-8);
   }

   @media (max-width: 48rem) {
     .g-home__more {
       grid-template-columns: minmax(0, 1fr);
     }
   }

   .g-home__index {
     display: grid;
     grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
     gap: var(--jp-space-6) var(--jp-space-8);
   }

   .g-home__category {
     padding-block-start: var(--jp-space-3);
     border-block-start: var(--jp-border-width) solid var(--jp-color-border);
   }

   .g-content .g-home__category h3 {
     margin: 0 0 var(--jp-space-2);
     color: var(--jp-color-fg-muted);
     font-size: var(--jp-text-xs);
     font-weight: var(--jp-weight-semibold);
     letter-spacing: 0.06em;
     text-transform: uppercase;
   }

   .g-home__count {
     font-family: var(--jp-font-mono);
     font-variant-numeric: tabular-nums;
   }

   .g-home__links {
     display: grid;
     gap: var(--jp-space-1);
     font-size: var(--jp-text-sm);
   }

   .g-home__links a {
     color: var(--jp-color-fg);
     text-decoration: none;
   }

   .g-home__links a:hover {
     text-decoration: underline;
   }
   ```
7. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-budget` (exits 0; report the figure next to step 1's). Then ask for an unsandboxed run of `make fmt` followed by `make lint` (Trunk's cache is outside the sandbox); if it is refused, report lint as not run. No browser check.

## Evidence
- Built by a Sonnet builder from this specification, commit 85fc96e, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2660 passed. `make test-react18`: 2660 passed. `make gallery-budget`: 153,239 / 160,000 JS. `make pack-check`: pass. `make test-consumers`: 3 built. `make test-e2e`: 11 passed. `make generate-check`: pass.
