---
id: T-0416
title: Show the brand's application templates on the brand book's Applications page
kind: feature
state: done
size: S
project: styles
repos: [styles]
groups: []
part_of: E-006
decomposed_from: T-0051
implements: []
depends_on: [T-0410, T-0415, T-0422]
awaits: []
lanes: []
touches: [apps/gallery/src/pages/brand/applications-page.tsx, apps/gallery/src/pages/brand/applications-page.test.tsx, apps/gallery/src/site-map.ts, apps/gallery/src/pages/brand-routes.ts, apps/gallery/src/pages/brand-routes.test.tsx, apps/gallery/src/app.test.tsx, apps/gallery/src/app-nav.test.tsx, apps/gallery/src/gallery.css]
reuses: [T-0422, T-0406]
profile: ""
relates_to: [T-0423, T-0424]
derived_from: "tasks/backlog/m1/T-0051-brand-pages.md — Applications: social/OG cards, favicon and app icons, email signature, slide and document headers (T-0417 merged in on 2026-11-30)"
groomed_with: 4f91902a09f8
source_key: ""
metadata: { executor: "sonnet" }
groomed_deps: [T-0410, T-0415, T-0422]
---

## Outcome
A designer can preview the brand's link card, favicon and app icons as the asset pipeline exports them, and copy its email signature, slide header and document header, from one brand-book page.

## Out of scope
- Producing the files: T-0423 (icons), T-0424 (social card); downloading them: T-0418.
- The 48 px favicon size, `icon.svg` and `icon-512.png` that the pipeline also writes: not previewed (the 16, 32, 180, 192 and maskable 512 previews cover every padding and background variant); they are offered on the Downloads page (T-0418).
- Exported templates (HTML signature file, slide master, Word/Docs template): not planned; the page shows the layout to copy.
- Checking the page by eye in a browser: not planned (the owner stopped manual browser checks on 2026-11-30); jsdom computes no layout, so ratios are checked through the `--jp-aspect-ratio` property and colours through the stylesheet written in Build notes.

## Acceptance criteria
- AC1. Given `BRAND_PAGES` and `BRAND_ROUTES`, when they are read, then `{ path: "/brand/applications", label: "Applications", description: "Social cards, favicons, app icons, email signatures, slides and documents." }` comes right after "Layout and spacing" and has a loader, the harness renders it with one h1 and no axe violations, the sidebar lists "Applications" after "Layout and spacing", and `#/brand/applications` shows the heading "Applications".
- AC2. Given the page with `jplimack`, when the `applications-social` section renders, then it holds two `svg[role="img"]` with `viewBox="0 0 1200 630"`, named `Social card: ${jplimack.tagline}` and "Social card: Getting started with @jplimack/styles", both inside an element with `data-theme="light"`.
- AC3. Given the `applications-icons` section, when it renders, then it has five figures captioned, in order, "favicon.ico · 16 × 16", "favicon.ico · 32 × 32", "apple-touch-icon.png · 180 × 180", "icon-192.png · 192 × 192", "icon-maskable-512.png · 512 × 512", inside `.g-icon-previews[data-theme="light"]`; the touch icon's nested mark `svg` has `x="21.6"` (180 × `ICON_PADDING.touch`, 0.12) and the maskable one `x="112.64"` (512 × `ICON_PADDING.maskable`, 0.22).
- AC4. Given the page, when it renders, then its `section.jp-brand-section`s are `applications-social`, `applications-icons`, `applications-signature`, `applications-slides`, `applications-documents` in that order, and the signature `.g-signature` shows, in order, "Alex Rivera", "Engineering lead", the `wordmark` `Logo` named `jplimack.name` and "alex@example.com", beside a "Copy text" `CodeBlock` holding `Alex Rivera\nEngineering lead · ${jplimack.name}\nalex@example.com`.
- AC5. Given the slides and documents sections, when they render, then each holds one `.jp-aspect-ratio` whose `--jp-aspect-ratio` is 16 / 9 (1.7778) and 1 / √2 (0.7071, A4) respectively and one `Logo` named `jplimack.name`; the slide frame contains "Quarterly review" and `p.g-slide-header__title` "Revenue held steady while costs fell", the document frame "Internal · 29 November 2026" and `p.g-doc-header__title` "Infrastructure plan for 2027".

## Cases not decided here
- A consumer brand without a `mark`, `wordmark` or `primary` logo (T-0432): `AppIcon` (T-0422 AC4) or `Logo` throws and the page's `ErrorBoundary` shows its alert; decided here as acceptable, since the Logo page behaves the same.
- The sample person, slide and document copy are fixed text, not brand data: decided here, because `Brand` holds no people.

## Tests to write first
Page tests in `apps/gallery/src/pages/brand/applications-page.test.tsx` (new; vitest `docs`, `make test FILTER=applications-page`), whose full content is in Build notes step 3; each renders `<ThemeEditorProvider><BrandApplicationsPage brand={jplimack} /></ThemeEditorProvider>` and finds sections as `section[aria-labelledby="<id>"]`. Before the work the whole file fails with `Failed to resolve import "./applications-page.tsx"`.
- AC1 — three one-line edits to existing tests (Build notes step 4): `brand-routes.test.tsx` "has one loader per brand page" expects `"Applications"` after `"Layout and spacing"` (fails before: `expected [ 'Overview', 'Logo', 'Colour', …(6) ] to deeply equal [ 'Overview', 'Logo', 'Colour', …(7) ]`; the `describe.each(BRAND_ROUTES)` harness then also renders the page with one h1 and no axe violations); `app-nav.test.tsx` `PAGE_LINKS` gains `"Applications"` after `"Layout and spacing"` (fails before: "lists the same sections and page links in the same order"); `app.test.tsx` `PAGE_TITLES` gains `["/brand/applications", "Applications"]` (fails before: `Unable to find role="heading" and name "Applications"`).
- AC2 — "previews the default and a page-specific social card in light" (write this one first) — asserts the `[viewBox, aria-label]` pairs of the section's `svg[role="img"]` equal `[["0 0 1200 630", `Social card: ${jplimack.tagline}`], ["0 0 1200 630", "Social card: Getting started with @jplimack/styles"]]` and each has a non-null `closest('[data-theme="light"]')`.
- AC3 — "previews every exported icon with its file name and size" — asserts the five `figcaption` texts above, `figures[2]`'s `svg svg` `x` is `"21.6"`, `figures[4]`'s is `"112.64"`, and `.g-icon-previews` has `data-theme` `"light"`.
- AC4 — "orders the application sections" and "shows the signature and its plain-text version" — assert the five `aria-labelledby` ids in order; the `.g-signature` children's `aria-label ?? textContent` equal `["Alex Rivera", "Engineering lead", jplimack.name, "alex@example.com"]`; the signature `svg`'s `viewBox` equals that of `render(<Logo brand={jplimack} variant="wordmark" label="reference" />)` (so it is the wordmark artwork); `.g-code__bar span` is `"Copy text"` and `.g-code pre code` is `` `Alex Rivera\nEngineering lead · ${jplimack.name}\nalex@example.com` ``.
- AC5 — "frames the slide and document headers at their ratios" — asserts `Number(style.getPropertyValue("--jp-aspect-ratio")).toFixed(4)` is `"1.7778"` (slides) and `"0.7071"` (documents), each section has exactly one `[role="img"][aria-label="${jplimack.name}"]`, and the texts above.

## Provides
- `apps/gallery/src/pages/brand/applications-page.tsx`: `export function BrandApplicationsPage({ brand }: { brand: Brand })` (return type inferred), registered as `/brand/applications` (`BRAND_LOADERS` key `"Applications"`), with sections `applications-social`, `applications-icons`, `applications-signature`, `applications-slides`, `applications-documents`.
- `BRAND_PAGES` entry `{ path: "/brand/applications", label: "Applications", … }` right after "Layout and spacing" (T-0418 inserts Downloads after it).
- Gallery CSS `.g-app-preview`, `.g-social-card`, `.g-icon-previews`, `.g-maskable`, `.g-signature`, `.g-slide-frame`, `.g-slide-header`, `.g-doc-frame`, `.g-doc-header`.

## Relies on
- T-0410 — `BRAND_LOADERS` (keyed by page label), `BRAND_ROUTES` and the harness in `brand-routes.test.tsx`; `BRAND_PAGES` in `site-map.ts`.
- T-0415 — the "Layout and spacing" entry (and its lines in `app-nav.test.tsx` `PAGE_LINKS` and `app.test.tsx` `PAGE_TITLES`) this one is inserted after.
- T-0422 — `SocialCard`, `AppIcon` and `ICON_PADDING` from `packages/styles/src/brand/templates.tsx`, re-exported by `@jplimack/styles/brand` (which the gallery's tsconfig, Vite config and the vitest `docs` project all resolve to library source).
- T-0406 — `BrandSection`.

## Contract
None: gallery-internal.

## Measurement
- Benchmark: None: a static page.
- Eval gate: None: not applicable.

## Telemetry
None: a UI library emits none.

## Fixtures
`jplimack`, and fixed sample copy in the page module (Build notes step 5).

## Readiness
All Definition of Ready items hold.

## Readiness notes
Merged with T-0417 on 2026-11-30 (owner ruling: both browser criteria dropped). Pre-flighted 2026-11-30 in a scratch copy of main plus wave 11 (T-0374, T-0411, T-0412, T-0413, T-0415): the build notes below were applied as written, each test failed before the work with the reason given, then `make typecheck`, `make test` (157 files, 2662 tests), `make gallery-budget` (initial JS 153,308 / 160,000 B, CSS 43,786 / 60,000 B gzipped) and `make lint` passed. Corrected here: the vitest `docs` project does alias `@jplimack/styles/brand` to source, so the templates are imported from there, not `@styles-src`; adding a brand page also changes `app-nav.test.tsx` and `app.test.tsx` (now in AC1, as T-0415 found); `1 / 1.4142` fails Biome's `noApproximativeNumericConstant`, so A4 is `Math.SQRT1_2`; `.g-signature` gets `justify-items: start` so the wordmark is not stretched; page tests live in their own file like T-0415's. Exemplar: T-0415 (`apps/gallery/src/pages/brand/layout-page.tsx` and its test file). Serial with T-0418, which inserts its lines right after this task's in the same five files.

## Build notes
1. Read `apps/gallery/src/site-map.ts` (`BRAND_PAGES`), `apps/gallery/src/pages/brand-routes.ts` (`BRAND_LOADERS`), `apps/gallery/src/pages/brand/layout-page.tsx` and `layout-page.test.tsx` (structure), `packages/styles/src/brand/templates.tsx` (`SocialCard`, `AppIcon`, `ICON_PADDING`), `apps/gallery/src/ui.tsx` (`CodeBlock`, `PageHeader`), `packages/styles/src/components/logo/logo.tsx` and `packages/styles/src/components/aspect-ratio/aspect-ratio.tsx`.
2. Write the test file of step 3 and the three edits of step 4 first, then run `make -o node_modules/.install-stamp test FILTER="applications-page brand-routes app-nav app.test"`: expect the import failure for `applications-page.test.tsx` and one failure in each of the other three files, as in Tests to write first. (`make` prints a pnpm "ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK" warning in the sandbox; it is harmless, the tests still run.)
3. Create `apps/gallery/src/pages/brand/applications-page.test.tsx`:
   ```tsx
   import { Logo } from "@jplimack/styles";
   import { jplimack } from "@styles-src/brand/jplimack.ts";
   import { render } from "@testing-library/react";
   import { describe, expect, it } from "vitest";
   import { ThemeEditorProvider } from "../../theme-state.tsx";
   import { BrandApplicationsPage } from "./applications-page.tsx";

   function renderPage(): HTMLElement {
     return render(
       <ThemeEditorProvider>
         <BrandApplicationsPage brand={jplimack} />
       </ThemeEditorProvider>,
     ).container;
   }

   function section(container: HTMLElement, id: string): Element {
     const found = container.querySelector(`section[aria-labelledby="${id}"]`);
     if (!found) throw new Error(`no section ${id}`);
     return found;
   }

   describe("applications page", () => {
     it("previews the default and a page-specific social card in light", () => {
       const social = section(renderPage(), "applications-social");
       const cards = Array.from(social.querySelectorAll('svg[role="img"]'));
       expect(
         cards.map((svg) => [svg.getAttribute("viewBox"), svg.getAttribute("aria-label")]),
       ).toEqual([
         ["0 0 1200 630", `Social card: ${jplimack.tagline}`],
         ["0 0 1200 630", "Social card: Getting started with @jplimack/styles"],
       ]);
       for (const card of cards) expect(card.closest('[data-theme="light"]')).not.toBeNull();
     });

     it("previews every exported icon with its file name and size", () => {
       const icons = section(renderPage(), "applications-icons");
       const figures = Array.from(icons.querySelectorAll("figure"));
       expect(figures.map((figure) => figure.querySelector("figcaption")?.textContent)).toEqual([
         "favicon.ico · 16 × 16",
         "favicon.ico · 32 × 32",
         "apple-touch-icon.png · 180 × 180",
         "icon-192.png · 192 × 192",
         "icon-maskable-512.png · 512 × 512",
       ]);
       expect(figures[2]?.querySelector("svg svg")?.getAttribute("x")).toBe("21.6");
       expect(figures[4]?.querySelector("svg svg")?.getAttribute("x")).toBe("112.64");
       expect(icons.querySelector(".g-icon-previews")?.getAttribute("data-theme")).toBe("light");
     });

     it("orders the application sections", () => {
       expect(
         Array.from(renderPage().querySelectorAll("section.jp-brand-section"), (item) =>
           item.getAttribute("aria-labelledby"),
         ),
       ).toEqual([
         "applications-social",
         "applications-icons",
         "applications-signature",
         "applications-slides",
         "applications-documents",
       ]);
     });

     it("shows the signature and its plain-text version", () => {
       const signatureSection = section(renderPage(), "applications-signature");
       const signature = signatureSection.querySelector(".g-signature");
       if (!signature) throw new Error("no .g-signature");
       expect(
         Array.from(
           signature.children,
           (child) => child.getAttribute("aria-label") ?? child.textContent,
         ),
       ).toEqual(["Alex Rivera", "Engineering lead", jplimack.name, "alex@example.com"]);
       const reference = render(<Logo brand={jplimack} variant="wordmark" label="reference" />);
       expect(signature.querySelector("svg")?.getAttribute("viewBox")).toBe(
         reference.container.querySelector("svg")?.getAttribute("viewBox"),
       );
       expect(signatureSection.querySelector(".g-code__bar span")?.textContent).toBe("Copy text");
       expect(signatureSection.querySelector(".g-code pre code")?.textContent).toBe(
         `Alex Rivera\nEngineering lead · ${jplimack.name}\nalex@example.com`,
       );
     });

     it("frames the slide and document headers at their ratios", () => {
       const container = renderPage();
       const slides = section(container, "applications-slides");
       const documents = section(container, "applications-documents");
       const ratio = (frame: Element) =>
         Number(
           frame
             .querySelector<HTMLElement>(".jp-aspect-ratio")
             ?.style.getPropertyValue("--jp-aspect-ratio"),
         ).toFixed(4);
       expect(ratio(slides)).toBe("1.7778");
       expect(ratio(documents)).toBe("0.7071");
       for (const frame of [slides, documents]) {
         expect(frame.querySelectorAll(`[role="img"][aria-label="${jplimack.name}"]`)).toHaveLength(1);
       }
       expect(slides.textContent).toContain("Quarterly review");
       expect(slides.querySelector("p.g-slide-header__title")?.textContent).toBe(
         "Revenue held steady while costs fell",
       );
       expect(documents.textContent).toContain("Internal · 29 November 2026");
       expect(documents.querySelector("p.g-doc-header__title")?.textContent).toBe(
         "Infrastructure plan for 2027",
       );
     });
   });
   ```
4. Existing tests, one inserted line each, nothing else changed: in `apps/gallery/src/pages/brand-routes.test.tsx` add `      "Applications",` after `      "Layout and spacing",` (inside "has one loader per brand page"); in `apps/gallery/src/app-nav.test.tsx` add `  "Applications",` after `  "Layout and spacing",` in `PAGE_LINKS`; in `apps/gallery/src/app.test.tsx` add `  ["/brand/applications", "Applications"],` after `  ["/brand/layout", "Layout and spacing"],` in `PAGE_TITLES`.
5. Create `apps/gallery/src/pages/brand/applications-page.tsx`:
   ```tsx
   import { AspectRatio, BrandSection, Logo } from "@jplimack/styles";
   import { AppIcon, type Brand, ICON_PADDING, SocialCard } from "@jplimack/styles/brand";
   import { CodeBlock, PageHeader } from "../../ui.tsx";

   const TOUCH_PREVIEW_PX = 90;
   const ANDROID_PREVIEW_PX = 96;
   const MASKABLE_PREVIEW_PX = 128;
   const previewStyle = (px: number) => ({ inlineSize: `${px}px`, blockSize: `${px}px` });

   const SAMPLE_PERSON = {
     name: "Alex Rivera",
     role: "Engineering lead",
     email: "alex@example.com",
   } as const;
   const SLIDE_SAMPLE = {
     section: "Quarterly review",
     title: "Revenue held steady while costs fell",
   } as const;
   const DOC_SAMPLE = {
     meta: "Internal · 29 November 2026",
     title: "Infrastructure plan for 2027",
   } as const;
   const SLIDE_RATIO = 16 / 9;
   /** A4 is 1 : √2 (210 × 297 mm). */
   const A4_RATIO = Math.SQRT1_2;

   export function BrandApplicationsPage({ brand }: { brand: Brand }) {
     return (
       <article>
         <PageHeader
           eyebrow="Brand book"
           title="Applications"
           lead="The brand where people meet it first: link previews, browser tabs, home screens, inboxes and slides."
         />
         <BrandSection
           id="applications-social"
           title="Social and link previews"
           description="Open Graph and social cards are 1200 × 630. The headline is the tagline unless a page sets its own."
         >
           <div className="g-grid-2" data-theme="light">
             <figure className="g-app-preview">
               <SocialCard
                 brand={brand}
                 className="g-social-card"
                 role="img"
                 aria-label={`Social card: ${brand.tagline}`}
               />
               <figcaption className="g-meta">Default</figcaption>
             </figure>
             <figure className="g-app-preview">
               <SocialCard
                 brand={brand}
                 eyebrow="Docs"
                 title="Getting started with @jplimack/styles"
                 className="g-social-card"
                 role="img"
                 aria-label="Social card: Getting started with @jplimack/styles"
               />
               <figcaption className="g-meta">Page-specific headline</figcaption>
             </figure>
           </div>
         </BrandSection>
         <BrandSection
           id="applications-icons"
           title="Favicon and app icons"
           description="Every icon is the mark. Touch and maskable icons sit on paper with padding, because the platform crops them."
         >
           <div className="g-icon-previews" data-theme="light">
             <figure>
               <AppIcon
                 brand={brand}
                 size={16}
                 role="img"
                 aria-label={`${brand.name} favicon, 16 by 16 pixels`}
               />
               <figcaption className="g-meta">favicon.ico · 16 × 16</figcaption>
             </figure>
             <figure>
               <AppIcon
                 brand={brand}
                 size={32}
                 role="img"
                 aria-label={`${brand.name} favicon, 32 by 32 pixels`}
               />
               <figcaption className="g-meta">favicon.ico · 32 × 32</figcaption>
             </figure>
             <figure>
               <AppIcon
                 brand={brand}
                 size={180}
                 padding={ICON_PADDING.touch}
                 background="var(--jp-color-bg)"
                 style={previewStyle(TOUCH_PREVIEW_PX)}
                 role="img"
                 aria-label={`${brand.name} Apple touch icon`}
               />
               <figcaption className="g-meta">apple-touch-icon.png · 180 × 180</figcaption>
             </figure>
             <figure>
               <AppIcon
                 brand={brand}
                 size={192}
                 style={previewStyle(ANDROID_PREVIEW_PX)}
                 role="img"
                 aria-label={`${brand.name} Android icon`}
               />
               <figcaption className="g-meta">icon-192.png · 192 × 192</figcaption>
             </figure>
             <figure>
               <span className="g-maskable">
                 <AppIcon
                   brand={brand}
                   size={512}
                   padding={ICON_PADDING.maskable}
                   background="var(--jp-color-bg)"
                   style={previewStyle(MASKABLE_PREVIEW_PX)}
                   role="img"
                   aria-label={`${brand.name} maskable icon`}
                 />
               </span>
               <figcaption className="g-meta">icon-maskable-512.png · 512 × 512</figcaption>
             </figure>
           </div>
         </BrandSection>
         <BrandSection
           id="applications-signature"
           title="Email signature"
           description="Plain text and the wordmark. No banners, quotes or social icons."
         >
           <div className="g-grid-2">
             <div className="g-signature">
               <strong>{SAMPLE_PERSON.name}</strong>
               <span>{SAMPLE_PERSON.role}</span>
               <Logo brand={brand} variant="wordmark" height="1rem" label={brand.name} />
               <span>{SAMPLE_PERSON.email}</span>
             </div>
             <CodeBlock
               label="Copy text"
               code={`${SAMPLE_PERSON.name}\n${SAMPLE_PERSON.role} · ${brand.name}\n${SAMPLE_PERSON.email}`}
             />
           </div>
         </BrandSection>
         <BrandSection
           id="applications-slides"
           title="Slide header"
           description="Mark top left, section label beside it, one rule, then the title."
         >
           <AspectRatio ratio={SLIDE_RATIO} className="g-slide-frame">
             <div className="g-slide-header">
               <div className="g-slide-header__bar">
                 <Logo brand={brand} variant="mark" height="1.5rem" label={brand.name} />
                 <span className="g-slide-header__section">{SLIDE_SAMPLE.section}</span>
               </div>
               <p className="g-slide-header__title">{SLIDE_SAMPLE.title}</p>
             </div>
           </AspectRatio>
         </BrandSection>
         <BrandSection
           id="applications-documents"
           title="Document header"
           description="Lockup on the left, status and date on the right, a rule, then the title."
         >
           <div className="g-doc-frame">
             <AspectRatio ratio={A4_RATIO}>
               <div className="g-doc-header">
                 <div className="g-doc-header__bar">
                   <Logo brand={brand} variant="primary" height="1.25rem" label={brand.name} />
                   <span className="g-doc-header__meta">{DOC_SAMPLE.meta}</span>
                 </div>
                 <p className="g-doc-header__title">{DOC_SAMPLE.title}</p>
               </div>
             </AspectRatio>
           </div>
         </BrandSection>
       </article>
     );
   }
   ```
6. Register the page. In `apps/gallery/src/site-map.ts`, after the `"Layout and spacing"` entry (the last in `BRAND_PAGES`), add:
   ```ts
     {
       path: "/brand/applications",
       label: "Applications",
       description: "Social cards, favicons, app icons, email signatures, slides and documents.",
     },
   ```
   In `apps/gallery/src/pages/brand-routes.ts`, after the `"Layout and spacing"` loader (the last in `BRAND_LOADERS`), add:
   ```ts
     Applications: () =>
       import("./brand/applications-page.tsx").then((module) => module.BrandApplicationsPage),
   ```
7. Append to the end of `apps/gallery/src/gallery.css` (tokens only; ink, muted ink and one border colour; the previews of exported files sit in `data-theme="light"` containers, the signature and headers follow the scheme):
   ```css
   /* Brand book: Applications */
   .g-app-preview {
     display: grid;
     gap: var(--jp-space-2);
     margin: 0;
   }

   .g-social-card {
     inline-size: 100%;
     block-size: auto;
     border: var(--jp-border-width) solid var(--jp-color-border);
     border-radius: var(--jp-radius-md);
   }

   .g-icon-previews {
     display: flex;
     flex-wrap: wrap;
     align-items: end;
     gap: var(--jp-space-8);
     padding: var(--jp-space-6);
     border-radius: var(--jp-radius-lg);
     background: var(--jp-color-bg-subtle);
     color: var(--jp-color-fg);
   }

   .g-icon-previews figure {
     display: grid;
     justify-items: center;
     gap: var(--jp-space-2);
     margin: 0;
   }

   .g-maskable {
     position: relative;
     display: inline-flex;
   }

   /* inset 10% leaves the 80% safe circle */
   .g-maskable::after {
     content: "";
     position: absolute;
     inset: 10%;
     border: var(--jp-border-width) dashed var(--jp-color-border-strong);
     border-radius: var(--jp-radius-full);
     pointer-events: none;
   }

   .g-signature {
     display: grid;
     align-content: start;
     justify-items: start;
     gap: var(--jp-space-1);
     padding: var(--jp-space-4);
     border: var(--jp-border-width) solid var(--jp-color-border);
     border-radius: var(--jp-radius-md);
     background: var(--jp-color-bg);
     color: var(--jp-color-fg);
     font-size: var(--jp-text-sm);
     line-height: var(--jp-leading-sm);
   }

   .g-signature span:last-child {
     color: var(--jp-color-fg-muted);
   }

   .g-slide-frame,
   .g-doc-frame .jp-aspect-ratio {
     border: var(--jp-border-width) solid var(--jp-color-border);
     background: var(--jp-color-bg);
   }

   .g-doc-frame {
     max-inline-size: 22rem;
   }

   .g-slide-header,
   .g-doc-header {
     display: grid;
     align-content: start;
     gap: var(--jp-space-6);
     padding: 6%;
     inline-size: 100%;
     block-size: 100%;
   }

   .g-slide-header__bar,
   .g-doc-header__bar {
     display: flex;
     align-items: center;
     justify-content: space-between;
     gap: var(--jp-space-3);
     padding-block-end: var(--jp-space-3);
     border-block-end: var(--jp-border-width) solid var(--jp-color-fg);
   }

   .g-slide-header__bar {
     justify-content: flex-start;
   }

   .g-slide-header__section,
   .g-doc-header__meta {
     color: var(--jp-color-fg-muted);
     font-size: var(--jp-text-xs);
     font-weight: var(--jp-weight-label);
     letter-spacing: var(--jp-tracking-label);
     text-transform: var(--jp-case-label);
   }

   .g-slide-header__title {
     margin: 0;
     font-family: var(--jp-font-display);
     font-size: var(--jp-text-3xl);
     font-weight: var(--jp-weight-heading);
     letter-spacing: var(--jp-tracking-heading);
     line-height: var(--jp-leading-3xl);
   }

   .g-doc-header__title {
     margin: 0;
     font-family: var(--jp-font-display);
     font-size: var(--jp-text-xl);
     font-weight: var(--jp-weight-heading);
     line-height: var(--jp-leading-xl);
   }

   /* 40rem is BREAKPOINTS.sm: a 16:9 frame at phone width is about 190px tall and clips overflow */
   @media (max-width: 40rem) {
     .g-slide-header__title {
       font-size: var(--jp-text-xl);
       line-height: var(--jp-leading-xl);
     }
   }
   ```
8. Gates, each run as `make -o node_modules/.install-stamp <target>` (dependencies are installed and the sandbox blocks the install step): `typecheck`, `test`, `gallery-budget`. Then, in unsandboxed runs (Trunk's cache is outside the sandbox), `make fmt` followed by `make lint`; if the unsandboxed run is refused, report lint as not run.

## Evidence
- Built by a Sonnet builder from this specification, commit 17c0d4c, 2026-11-30.
- `make lint`: no issues. `make typecheck`: pass. `make test`: 2668 passed. `make test-react18`: 2668 passed. `make gallery-budget`: 153,323 / 160,000 JS. `make generate-check`: pass.
