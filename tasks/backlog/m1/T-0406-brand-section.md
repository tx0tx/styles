---
id: T-0406
title: Add the BrandSection brand component
kind: feature
state: done
size: XS
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: ""
implements: []
depends_on: []
awaits: []
lanes: []
touches: [packages/styles/src/components/brand-section, packages/styles/manifest.generated.json, packages/styles/src/components/index.generated.ts, packages/styles/src/styles.generated.css]
reuses: []
profile: ""
relates_to: []
derived_from: "E-006 (brand components for the brand book) — BrandSection; replaces the gallery Section (apps/gallery/src/ui.tsx) on brand-book pages"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: []
---

## Outcome
An app can divide a brand book or guidelines page into linkable, labelled sections with a heading and lead, using `<BrandSection>`.

## Out of scope
- Full-width page bands with background tones: the existing `Section` component (`packages/styles/src/components/section`).
- Page titles: `PageHeader` (existing component) and the gallery's own `PageHeader` in `apps/gallery/src/ui.tsx`.
- Replacing the gallery's `Section` on docs pages: not planned; T-0407 swaps it on brand pages only.

## Acceptance criteria
- AC1. Given `<BrandSection id="clear-space" title="Clear space"><p>Body</p></BrandSection>`, when it renders, then the root is `<section class="jp-brand-section" aria-labelledby="clear-space">` and its first child is an `h2` with `id="clear-space"` and text "Clear space", followed by the children inside `.jp-brand-section__body`.
- AC2. Given `level={3}`, when it renders, then the heading is an `h3` (and no `h2` exists).
- AC3. Given `description="Values follow the theme editor."`, when it renders, then `.jp-brand-section__description` holds that text right after the heading; without it there is no such element. Positive control: the first render's query is non-null.

## Cases not decided here
- Two sections with the same `id` on one page: invalid HTML the caller must avoid; documented in a11y, not detected.

## Tests to write first
- AC1 — "labels the section with its heading" — `packages/styles/src/components/brand-section/brand-section.test.tsx` (vitest `styles`; write this one first) — renders `<BrandSection id="clear-space" title="Clear space"><p>Body</p></BrandSection>`; with `const region = screen.getByRole("region", { name: "Clear space" })` asserts `region.tagName` equals `"SECTION"`, `region.firstElementChild?.tagName` equals `"H2"`, `region.firstElementChild?.id` equals `"clear-space"`, and `region.querySelector(".jp-brand-section__body")?.textContent` equals `"Body"` — fails before the work because the scaffold renders an unnamed div, so `getByRole("region", { name: "Clear space" })` throws.
- AC2 — "renders the heading at the requested level" — same file — with `level={3}` asserts `container.querySelector("h3")?.textContent` equals `"Clear space"` and `container.querySelector("h2")` is null — fails before the work because the scaffold renders no heading (`h3` query is null).
- AC3 — "shows the description only when given" — same file — with `description="Values follow the theme editor."` asserts `container.querySelector(".jp-brand-section__description")?.textContent` equals `"Values follow the theme editor."` and that element's `previousElementSibling?.tagName` equals `"H2"`; without `description` the query is null — fails before the work because the scaffold renders no `.jp-brand-section__description`.

## Provides
- `BrandSection` from `@jplimack/styles`: `export const BrandSection: ForwardRefExoticComponent<BrandSectionProps & RefAttributes<HTMLElement>>`.
- `export interface BrandSectionProps extends Omit<ComponentPropsWithoutRef<"section">, "id" | "title"> { id: string; title: string; description?: ReactNode; level?: 2 | 3 }`.
- Classes `.jp-brand-section`, `__heading`, `__description`, `__body`; `data-level`; CSS variable `--jp-brand-section-gap`.
- Stylesheet `@jplimack/styles/css/brand-section.css`.

## Relies on
None.

## Contract
New public export `BrandSection`, `BrandSectionProps`; classes and `--jp-brand-section-gap`. Additive (`feat:`).

## Measurement
- Benchmark: `brand-section.css` at most 300 bytes gzipped (provisional: no evidence yet), measured after `make build` with `gzip -c packages/styles/dist/css/brand-section.css | wc -c`. `make pack-check` passes.
- Eval gate: None: no eval set for UI components.

## Telemetry
None: a UI library emits none.

## Fixtures
None.

## Readiness
All Definition of Ready items hold.

## Readiness notes
Exemplar: `packages/styles/src/components/card/*` (server-safe component) and `apps/gallery/src/docs/guide-view.tsx` `GuideSectionView` (a `section` named by its heading through `aria-labelledby`). Preflight 2026-11-29: the Build notes 3 component was typechecked against `tsconfig.base.json` (tsc 7.0.2).

## Build notes
1. Read: the component contract; `apps/gallery/src/ui.tsx` `Section` and `.g-section` in `apps/gallery/src/gallery.css` (the look to match); `packages/styles/src/components/heading/heading.css` (heading character tokens).
2. `make -o node_modules/.install-stamp new-component NAME=brand-section CATEGORY=brand`. Run every make target in these notes with `-o node_modules/.install-stamp`: dependencies are already installed and the sandbox blocks the install step.
3. `brand-section.tsx`, server-safe. `forwardRef<HTMLElement, BrandSectionProps>`; destructure `{ id, title, description, level = 2, className, children, ...rest }`; imports `forwardRef`, `type ComponentPropsWithoutRef`, `type ReactNode` from `react`, `cx` from `../../internal/cx.ts`. Markup:
   ```tsx
   const HeadingTag = level === 3 ? "h3" : "h2";
   <section ref={ref} className={cx("jp-brand-section", className)} aria-labelledby={id} data-level={level} {...rest}>
     <HeadingTag id={id} className="jp-brand-section__heading">{title}</HeadingTag>
     {description ? <p className="jp-brand-section__description">{description}</p> : null}
     <div className="jp-brand-section__body">{children}</div>
   </section>
   ```
   JSDoc: `id` "Id of the heading, so `#<id>` links land on the section. Unique on the page.", `title` "Section heading.", `description` "One or two sentences under the heading.", `level` "Heading level, chosen to fit the page outline." `@default 2`. Component: "A labelled, linkable section of a brand book page."
4. `brand-section.css` (character from rules and type, no fills):
   - `.jp-brand-section { display: grid; gap: var(--jp-space-4); margin-block: 0 var(--jp-brand-section-gap, var(--jp-space-12)); padding-block-start: var(--jp-space-6); border-block-start: var(--jp-border-width) solid var(--jp-color-border); color: var(--jp-color-fg); }`
   - `__heading { margin: 0; color: var(--jp-heading-color); font-family: var(--jp-font-heading); font-size: var(--jp-text-2xl); font-weight: var(--jp-weight-heading); letter-spacing: var(--jp-tracking-heading); line-height: var(--jp-leading-2xl); text-transform: var(--jp-case-heading); scroll-margin-block-start: var(--jp-space-6); }`
   - `[data-level="3"] .jp-brand-section__heading { font-size: var(--jp-text-xl); line-height: var(--jp-leading-xl); }`
   - `__description { margin: 0; max-inline-size: var(--jp-container-sm); color: var(--jp-color-fg-muted); font-size: var(--jp-text-md); line-height: var(--jp-leading-md); }`
   - `__body { display: grid; gap: var(--jp-space-4); min-inline-size: 0; }`
   Every token named here exists in `packages/styles/src/tokens/tokens.generated.css` (checked 2026-11-29).
5. Meta: `name: "BrandSection"`, `category: "brand"`, `parts: ["BrandSection"]`, description "A labelled section of a brand book or guidelines page: a ruled heading that can be linked to, an optional lead and the content.", a11y ["A <section> named by its heading through aria-labelledby, so it is a region landmark.", "Pick `level` to fit the page outline; keep `id` unique on the page."], cssVars `--jp-brand-section-gap` "Space after the section. Defaults to --jp-space-12.", usage do ["Give every section an id so the brand book can deep-link to it."], dont ["Don't use it for marketing page bands; use Section."], `related: ["Section", "PageHeader", "Heading"]`, `playground: { props: { id: "playground-section", title: "Clear space" }, children: "Keep empty space equal to half the mark's height on every side." }`.
6. Examples (3), with literal text (do not import brand data into examples):
   - `Basic`: `<BrandSection id="story" title="Our story"><p>JPlimack builds tools for people who run real systems: trading desks, hardware fleets, tax filings. The work is serious, so the interface is calm.</p></BrandSection>`.
   - `WithDescription`: `<BrandSection id="ramps" title="Ramps" description="Each ramp is generated from one hue."><p>Change --jp-accent-hue and all twelve accent steps follow.</p></BrandSection>`.
   - `Nested`: `<BrandSection id="logos" title="Logos">` containing `<BrandSection id="primary-lockup" title="Primary lockup" level={3}><p>The default. Use it wherever there is room: site headers, documents, slides.</p></BrandSection>` and `<BrandSection id="mark" title="Mark" level={3}><p>For small or square spaces: favicons, app icons, avatars, tight headers.</p></BrandSection>`.
   Every id in this file is unique (`story`, `ramps`, `logos`, `primary-lockup`, `mark`), because the gallery component page renders all examples on one page.
7. Gates: `make generate`, `make typecheck`, `make test`, `make build` then the gzip command in Measurement, `make pack-check`. Do not run `make lint` or `make fmt` (the component contract forbids it in a builder's worktree); format as Biome would and report lint as not run. The three generated files in `touches` (`manifest.generated.json`, `components/index.generated.ts`, `styles.generated.css`) are also rewritten by the other brand-component tasks built in parallel (T-0400, T-0402, T-0403, T-0404, T-0405, T-0406); never merge them by hand: after rebasing onto main, run `make -o node_modules/.install-stamp generate` and keep its output.
8. Browser check: `make gallery`, open http://localhost:5173/#/components/brand-section and switch the scheme with the `ThemeToggle` in the gallery header. In the `WithDescription` example, light: a thin warm-grey rule across the top, the "Ramps" heading in ink in the heading face, and the description in muted ink below it, no wider than 40rem (`--jp-container-sm`); dark: the same in off-white and muted off-white on the dark page, with the top rule still visible. In `Nested` the two `h3` headings are visibly smaller than the `h2` in both schemes. Then, in DevTools, add `--jp-case-heading: uppercase` to the `:root` styles: every `.jp-brand-section__heading` turns uppercase (it follows the token).

## Evidence
- Built by a Sonnet builder from this specification, merged after an Opus review of the wave-1 merge, commit 0e39c7c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2019 passed. `make test-react18`: 2019 passed.
- `make pack-check`: pass. `make test-consumers`: 3 fixtures built. `make mcp-inspect`: 10 tools ok. `make test-e2e`: 1 passed. `make gallery-build`: pass.
- Browser checks listed by the builder are carried to the wave-2 browser pass.
