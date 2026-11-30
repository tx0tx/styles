---
id: T-0417
title: Show the brand's email and presentation templates on the Applications page
kind: feature
state: cancelled
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0416]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/applications-page.tsx, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0406]
profile: ""
relates_to: []
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Applications: email signature, slide and document headers"
groomed_with: ""
source_key: ""
metadata: { executor: "sonnet" }
---

## Outcome
Anyone writing an email, a deck or a document can copy the brand's signature layout and header treatment from one page.

## Out of scope
- Exported templates (HTML signature file, slide master, Word/Docs template): not planned; the page shows the layout to copy.
- Social cards and icons: T-0416.

## Acceptance criteria
- AC1. Given the Applications page, when it renders, then after `applications-social` and `applications-icons` come `BrandSection`s `applications-signature`, `applications-slides`, `applications-documents`, in that order.
- AC2. Given the signature section, when it renders, then the sample shows, in order, the sample person's name "Alex Rivera", role "Engineering lead", the brand `Logo` (variant `wordmark`, `label` = brand name) and the contact line "alex@example.com", and a "Copy text" `CodeBlock` holds the plain-text signature `Alex Rivera\nEngineering lead · JPlimack\nalex@example.com` (brand name taken from `brand.name`).
- AC3. Given the slides section, when it renders, then it shows a 16:9 `AspectRatio` frame containing the `mark` logo, the section label "Quarterly review" and a title "Revenue held steady while costs fell" set in `--jp-font-display`; the documents section shows a frame with ratio `1 / 1.4142` (A4) containing the `primary` logo, the meta "Internal · 29 November 2026" and a title "Infrastructure plan for 2027".
- AC4. Given `make gallery`, when the three sections are viewed in light and dark at Full and Phone widths, then the signature reads as plain left-aligned lines with no colour other than ink and muted ink, the slide and document headers use one rule line and type hierarchy only (no fills, no gradients), and both frames keep their ratios.

## Cases not decided here
- A brand without a `wordmark` or `primary` logo: `Logo` throws and the page's `ErrorBoundary` shows its alert (same rule as T-0416).
- The sample person and dates are fixed copy, not brand data: decided here, because `Brand` holds no people.

## Tests to write first
All in `apps/gallery/src/pages/brand-routes.test.tsx` (vitest `docs`), extending T-0416's applications tests: render `<ThemeEditorProvider><BrandApplicationsPage brand={jplimack} /></ThemeEditorProvider>` and find sections as `container.querySelector('section[aria-labelledby="<id>"]')`.
- AC1 — "orders the application sections" (write this one first) — asserts `Array.from(container.querySelectorAll("section.jp-brand-section"), (section) => section.getAttribute("aria-labelledby"))` equals `["applications-social", "applications-icons", "applications-signature", "applications-slides", "applications-documents"]` — fails before the work because only the first two exist.
- AC2 — "shows the signature and its plain-text version" — in the `applications-signature` section, with `const signature = section.querySelector(".g-signature")`, asserts `Array.from(signature.children, (child) => child.getAttribute("aria-label") ?? child.textContent)` equals `["Alex Rivera", "Engineering lead", jplimack.name, "alex@example.com"]` (the third child is the `Logo`, named by its `aria-label`), the signature logo's `svg` `viewBox` equals the `viewBox` of the `svg` in a separate `render(<Logo brand={jplimack} variant="wordmark" label="reference" />)` (so it is the wordmark artwork; `Logo` sets no variant attribute), `section.querySelector(".g-code__bar span")?.textContent` equals `"Copy text"`, and `section.querySelector(".g-code pre code")?.textContent` equals `` `Alex Rivera\nEngineering lead · ${jplimack.name}\nalex@example.com` `` — fails before the work because the section does not exist.
- AC3 — "frames the slide and document headers at their ratios" — asserts, for the `.jp-aspect-ratio` in the `applications-slides` section, `Number(frame.style.getPropertyValue("--jp-aspect-ratio")).toFixed(4)` equals `"1.7778"`, and for the one in `applications-documents` `"0.7071"`; each section holds exactly one `[role="img"][aria-label="${jplimack.name}"]`; the slides section's text contains "Quarterly review" and its `p.g-slide-header__title` text equals `"Revenue held steady while costs fell"`; the documents section's text contains "Internal · 29 November 2026" and its `p.g-doc-header__title` text equals `"Infrastructure plan for 2027"` — fails before the work because neither section exists. The `--jp-font-display` half (jsdom computes no styles) is checked by `grep -A3 "^.g-slide-header__title" apps/gallery/src/gallery.css | grep -c "font-family: var(--jp-font-display)"` printing `1` (recorded in the report).
- AC4 — browser check (Build notes 8), recorded in the report with what was seen in each of the four combinations (light/dark × desktop/375 px); it cannot be automated because jsdom computes no layout or colour.

## Provides
- `BrandApplicationsPage` with sections `applications-signature`, `applications-slides`, `applications-documents`.
- Gallery CSS `.g-signature`, `.g-slide-header`, `.g-doc-header`.

## Relies on
- T-0416 — `apps/gallery/src/pages/brand/applications-page.tsx` with its first two sections.
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
Fixed sample copy in the page module (below).

## Readiness
All Definition of Ready items hold.

## Build notes
1. Open `apps/gallery/src/pages/brand/applications-page.tsx` (T-0416), `apps/gallery/src/ui.tsx` (`CodeBlock`), `packages/styles/src/components/logo/logo.tsx` (`brand`, `variant`, `height`, `label`), `packages/styles/src/components/aspect-ratio/aspect-ratio.tsx`.
2. Add to the module's imports `AspectRatio` and `Logo` (into the existing `@jplimack/styles` import, sorted) and `CodeBlock` (into the existing `../../ui.tsx` import). Sample copy constants at the top of the module:
   ```ts
   const SAMPLE_PERSON = { name: "Alex Rivera", role: "Engineering lead", email: "alex@example.com" } as const;
   const SLIDE_SAMPLE = { section: "Quarterly review", title: "Revenue held steady while costs fell" } as const;
   const DOC_SAMPLE = { meta: "Internal · 29 November 2026", title: "Infrastructure plan for 2027" } as const;
   const A4_RATIO = 1 / 1.4142;
   const SLIDE_RATIO = 16 / 9;
   ```
3. `applications-signature`, title "Email signature", description "Plain text and the wordmark. No banners, quotes or social icons." Content: `<div className="g-grid-2">` with `<div className="g-signature">` (`<strong>` name, `<span>` role, `<Logo brand={brand} variant="wordmark" height="1rem" label={brand.name} />`, `<span>` email) and `<CodeBlock label="Copy text" code={`${SAMPLE_PERSON.name}\n${SAMPLE_PERSON.role} · ${brand.name}\n${SAMPLE_PERSON.email}`} />`.
4. `applications-slides`, title "Slide header", description "Mark top left, section label beside it, one rule, then the title." Content: `<AspectRatio ratio={SLIDE_RATIO} className="g-slide-frame"><div className="g-slide-header"><div className="g-slide-header__bar"><Logo brand={brand} variant="mark" height="1.5rem" label={brand.name} /><span className="g-slide-header__section">{SLIDE_SAMPLE.section}</span></div><p className="g-slide-header__title">{SLIDE_SAMPLE.title}</p></div></AspectRatio>`.
5. `applications-documents`, title "Document header", description "Lockup on the left, status and date on the right, a rule, then the title." Content: `<div className="g-doc-frame"><AspectRatio ratio={A4_RATIO}><div className="g-doc-header"><div className="g-doc-header__bar"><Logo brand={brand} variant="primary" height="1.25rem" label={brand.name} /><span className="g-doc-header__meta">{DOC_SAMPLE.meta}</span></div><p className="g-doc-header__title">{DOC_SAMPLE.title}</p></div></AspectRatio></div>`; `.g-doc-frame { max-inline-size: 22rem; }`.
6. CSS (tokens only; ink, muted ink, one border colour; no fills beyond `--jp-color-bg`): `.g-signature { display: grid; gap: var(--jp-space-1); padding: var(--jp-space-4); border: var(--jp-border-width) solid var(--jp-color-border); border-radius: var(--jp-radius-md); background: var(--jp-color-bg); color: var(--jp-color-fg); font-size: var(--jp-text-sm); line-height: var(--jp-leading-sm); }`, `.g-signature span:last-child { color: var(--jp-color-fg-muted); }`; `.g-slide-frame, .g-doc-frame .jp-aspect-ratio { border: var(--jp-border-width) solid var(--jp-color-border); background: var(--jp-color-bg); }`; `.g-slide-header, .g-doc-header { display: grid; align-content: start; gap: var(--jp-space-6); padding: 6%; inline-size: 100%; block-size: 100%; }`; `.g-slide-header__bar, .g-doc-header__bar { display: flex; align-items: center; justify-content: space-between; gap: var(--jp-space-3); padding-block-end: var(--jp-space-3); border-block-end: var(--jp-border-width) solid var(--jp-color-fg); }` followed by `.g-slide-header__bar { justify-content: flex-start; }`; `.g-slide-header__section, .g-doc-header__meta { color: var(--jp-color-fg-muted); font-size: var(--jp-text-xs); font-weight: var(--jp-weight-label); letter-spacing: var(--jp-tracking-label); text-transform: var(--jp-case-label); }`; `.g-slide-header__title { margin: 0; font-family: var(--jp-font-display); font-size: var(--jp-text-3xl); font-weight: var(--jp-weight-heading); letter-spacing: var(--jp-tracking-heading); line-height: var(--jp-leading-3xl); }`; `.g-doc-header__title { margin: 0; font-family: var(--jp-font-display); font-size: var(--jp-text-xl); font-weight: var(--jp-weight-heading); line-height: var(--jp-leading-xl); }`; and, because `.jp-aspect-ratio` clips with `overflow: hidden` and a 16:9 frame at Phone width is about 190 px tall, `@media (max-width: 40rem) { .g-slide-header__title { font-size: var(--jp-text-xl); line-height: var(--jp-leading-xl); } }` (40rem is `BREAKPOINTS.sm`; media queries cannot read tokens).
7. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-build`. Then ask for an unsandboxed run of `make lint`; if it is refused, report lint as not run.
8. Browser check: `make gallery`, open http://localhost:5173/#/brand/applications, scroll to "Email signature", and switch the scheme with the `ThemeToggle` in the gallery header. Light: the `.g-signature` card is paper-coloured with a thin border, the name in bold ink, the role in ink, the wordmark in ink and the email in muted ink, all left-aligned; the slide frame (`.g-slide-frame`) shows the mark and "QUARTERLY REVIEW" (or the label case the theme sets) above one ink rule and the title in large display type; the document frame is portrait with the lockup and meta above one rule. Dark: the same layouts with a dark page background, off-white ink and muted off-white, and a light rule line; still no fills other than the page colour and no gradients. With the DevTools device toolbar at 375 px wide, in both schemes, the slide frame keeps 16:9 and its title is not clipped, and the document frame keeps its A4 proportion. The "6%" padding is a proportion of the frame, so headers scale with it. If the slide title is still clipped at Phone width after the step 6 media query, stop and report it with a screenshot; do not choose another size.

## Cancelled
Merged into T-0416 on 2026-11-30 after browser checks were dropped.
